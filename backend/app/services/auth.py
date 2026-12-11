"""Registration and login rules."""
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.exceptions import AuthenticationError, ConflictError
from app.models import User
from app.repositories.users import UserRepository
from app.security import create_access_token, hash_password, verify_password


class AuthService:
    def __init__(self, db: Session):
        self.db = db
        self.users = UserRepository(db)

    def register(self, name: str, email: str, password: str) -> User:
        email = email.strip().lower()
        if self.users.get_by_email(email):
            raise ConflictError("A user with this email already exists")
        try:
            # Role is never taken from the client: public sign-ups are always regular users.
            return self.users.add(name, email, hash_password(password))
        except IntegrityError as exc:  # lost a race with a concurrent registration
            self.db.rollback()
            raise ConflictError("A user with this email already exists") from exc

    def login(self, email: str, password: str) -> str:
        user = self.users.get_by_email(email.strip().lower())
        # Same message for unknown email and wrong password to avoid user enumeration.
        if user is None or not verify_password(password, user.password_hash):
            raise AuthenticationError("Invalid email or password")
        return create_access_token(user.id, user.role.value)
