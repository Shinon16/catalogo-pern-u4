-- Esquema del catálogo de productos (PostgreSQL / Neon)
-- Cada producto tiene identificador, nombre, precio e imagen (URL).

CREATE TABLE IF NOT EXISTS products (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(255)   NOT NULL CHECK (char_length(trim(name)) > 0),
  price      NUMERIC(10, 2) NOT NULL CHECK (price > 0),
  image      VARCHAR(500)   NOT NULL,
  created_at TIMESTAMPTZ    NOT NULL DEFAULT CURRENT_TIMESTAMP
);
