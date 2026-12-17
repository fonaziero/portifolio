-- Registro das perguntas do terminal victor.ai, para saber o que os visitantes querem saber.
-- Sem IP nem nada que identifique quem perguntou. Registros com mais de 90 dias são apagados.
CREATE TABLE questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  lang TEXT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT,
  mood TEXT,
  sources TEXT,
  status TEXT NOT NULL
);

CREATE INDEX questions_created_at ON questions (created_at);
