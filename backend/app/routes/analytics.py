
from flask import Blueprint, jsonify, current_app, request

from app.utils.database import load_dataset
from app.utils.currency import convert_inr_to_usd

analytics_bp = Blueprint("analytics", __name__)


@analytics_bp.route("/analytics/summary", methods=["GET"])
def analytics_summary():

    db_path = current_app.config["DATABASE"]

    orders_data = load_dataset(db_path, "orders")
    products_data = load_dataset(db_path, "products")
    shipments_data = load_dataset(db_path, "shipments")

    if not orders_data or not products_data or not shipments_data:
        return jsonify({
            "status": "error",
            "message": "Please ingest JSON, CSV and XML files first."
        }), 400

    # Read filters from URL
    start_date = request.args.get("start_date")
    end_date = request.args.get("end_date")
    category_filter = request.args.get("category")
    status_filter = request.args.get("status")

    # Pagination parameters
    try:
        page = int(request.args.get("page", 1))
        limit = int(request.args.get("limit", 10))

        if page < 1 or limit < 1 or limit > 100:
            raise ValueError

    except ValueError:
        return jsonify({
            "status": "error",
            "message": "Page must be positive and limit must be between 1 and 100."
        }), 400

    # Lookup dictionaries
    products = {
        product["ProductID"]: product
        for product in products_data
    }

    shipments = {
        str(shipment["order_id"]): shipment
        for shipment in shipments_data
    }

    # Summary counters
    total_orders = 0
    total_revenue = 0
    delayed_orders = 0
    category_revenue = {}

    delivery_performance = {
        "Delivered": 0,
        "Delayed": 0
    }

    revenue_trend = {}
    order_count_trend = {}

    # Store filtered orders
    filtered_orders = []

    # Process orders
    for order in orders_data["orders"]:

        order_date = order.get("order_date", "")
        shipment = shipments.get(str(order.get("order_id")))

        shipment_status = (
            shipment.get("status", "Unknown")
            if shipment else "Unknown"
        )

        # Date filtering
        if start_date and order_date < start_date:
            continue

        if end_date and order_date > end_date:
            continue

        # Delivery status filtering
        if status_filter and shipment_status.lower() != status_filter.lower():
            continue

        order_total = 0
        matched_category = False

        for item in order.get("items", []):

            product = products.get(item.get("product_id"))

            if not product:
                continue

            category = product.get("Category", "Unknown")

            # Category filtering
            if category_filter and category.lower() != category_filter.lower():
                continue

            matched_category = True

            quantity = float(item.get("qty", 0))
            price = float(item.get("price", 0))

            item_total = quantity * price
            order_total += item_total

            category_revenue[category] = (
                category_revenue.get(category, 0) + item_total
            )

        # Skip orders without matching category
        if category_filter and not matched_category:
            continue

        # Add order to filtered list
        filtered_orders.append({
            "order_id": order.get("order_id"),
            "order_date": order_date,
            "customer": order.get("customer", {}),
            "total_amount": round(order_total, 2),
            "delivery_status": shipment_status
        })

        # Update summary
        total_orders += 1
        total_revenue += order_total

        if shipment_status.lower() == "delayed":
            delayed_orders += 1

        if shipment_status in delivery_performance:
            delivery_performance[shipment_status] += 1

        revenue_trend[order_date] = (
            revenue_trend.get(order_date, 0) + order_total
        )

        order_count_trend[order_date] = (
         order_count_trend.get(order_date, 0) + 1
        )

    # Pagination calculation
    total_records = len(filtered_orders)

    total_pages = (
        total_records + limit - 1
    ) // limit

    start_index = (page - 1) * limit
    end_index = start_index + limit

    paginated_orders = filtered_orders[start_index:end_index]

    # Currency conversion: INR to USD
    currency_conversion = convert_inr_to_usd(total_revenue)

    # Final API response
    return jsonify({
        "status": "success",

        "filters": {
            "start_date": start_date,
            "end_date": end_date,
            "category": category_filter,
            "delivery_status": status_filter
        },

        "pagination": {
            "current_page": page,
            "per_page": limit,
            "total_records": total_records,
            "total_pages": total_pages
        },

        "orders": paginated_orders,

        "summary": {
            "total_orders": total_orders,
            "total_revenue": round(total_revenue, 2),

            "currency_conversion": currency_conversion,

            "total_products": sum(
                1 for product in products_data
                if not category_filter
                or product.get("Category", "").lower()
                == category_filter.lower()
            ),

            "delayed_orders": delayed_orders,
            "category_revenue": category_revenue,
            "revenue_trend": revenue_trend,
            "order_count_trend": order_count_trend,
            "delivery_performance": delivery_performance
        }
    }), 200
