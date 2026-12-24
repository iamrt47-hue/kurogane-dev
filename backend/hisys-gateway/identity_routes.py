
# KUROGANE HEAVY INDUSTRIES / 黒鉄重工
# CENTRAL IDENTITY ROUTES
# REV.06-B.02

from flask import redirect

from config import OIDC_ISSUER


def register_identity_routes(app):

    account_url = (
        OIDC_ISSUER.rstrip("/")
        + "/account/"
    )

    @app.get("/identity/account")
    def identity_account():

        return redirect(
            account_url,
            code=302
        )
