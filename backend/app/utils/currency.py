import requests
from decimal import Decimal, InvalidOperation


def convert_inr_to_usd(amount):

    url = "https://api.frankfurter.dev/v2/rate/inr/usd"

    try:
        response = requests.get(url, timeout=5)
        response.raise_for_status()

        data = response.json()

        exchange_rate = Decimal(str(data["rate"]))

        if exchange_rate <= 0:
            raise ValueError("Invalid exchange rate.")

        inr_amount = Decimal(str(amount))
        usd_amount = inr_amount * exchange_rate

        return {
            "status": "success",
            "base_currency": "INR",
            "target_currency": "USD",
            "exchange_rate": float(exchange_rate),
            "rate_date": data["date"],
            "converted_revenue": round(float(usd_amount), 2),
            "source": "Frankfurter API"
        }

    except (
        requests.exceptions.RequestException,
        ValueError,
        KeyError,
        TypeError,
        InvalidOperation
    ):
        return {
            "status": "unavailable",
            "message": "Currency conversion service is currently unavailable."
        }
