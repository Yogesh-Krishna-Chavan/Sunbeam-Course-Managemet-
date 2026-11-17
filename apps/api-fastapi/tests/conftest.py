import os

os.environ.setdefault("DATABASE_URL", "mysql://test:test@localhost:3306/sunbeam_test")
os.environ.setdefault("JWT_SECRET", "test-secret-that-is-long-enough-for-tests")
os.environ.setdefault("JWT_ISSUER", "sunbeam-api")
os.environ.setdefault("JWT_AUDIENCE", "sunbeam-web")
os.environ.setdefault("BCRYPT_ROUNDS", "10")
