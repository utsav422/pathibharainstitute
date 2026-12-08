"""Create or update an administrator account securely.

Examples:
    python -m app.scripts.create_admin --email admin@example.com --name "Admin"
    python -m app.scripts.create_admin --email admin@example.com --password 'StrongPass123!' --role SUPER_ADMIN

If --password is omitted a cryptographically secure password is generated and printed once.
"""
import argparse
import secrets

from sqlalchemy import select

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.user import AdminUser, Role


def main() -> None:
    parser = argparse.ArgumentParser(description="Create or update a Pathibhara administrator.")
    parser.add_argument("--email", required=True)
    parser.add_argument("--name", default="Administrator")
    parser.add_argument("--password")
    parser.add_argument("--role", default="SUPER_ADMIN", choices=["SUPER_ADMIN", "ADMIN", "EDITOR", "STAFF"])
    args = parser.parse_args()

    db = SessionLocal()
    try:
        role = db.execute(select(Role).where(Role.name == args.role)).scalar_one_or_none()
        if not role:
            raise SystemExit(f"Role {args.role} does not exist. Run the seed script first.")

        password = args.password or secrets.token_urlsafe(14)
        generated = args.password is None
        user = db.execute(select(AdminUser).where(AdminUser.email == args.email.lower())).scalar_one_or_none()
        if user:
            user.full_name = args.name
            user.hashed_password = hash_password(password)
            user.role_id = role.id
            user.is_active = True
            user.deleted_at = None
            action = "updated"
        else:
            user = AdminUser(
                email=args.email.lower(),
                full_name=args.name,
                hashed_password=hash_password(password),
                role_id=role.id,
            )
            db.add(user)
            action = "created"
        db.commit()
        print(f"Administrator {args.email} {action} with role {args.role}.")
        if generated:
            print(f"Temporary password: {password}")
            print("Store it securely and change it after first login.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
