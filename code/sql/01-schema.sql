-- Lektion 8 – Übungsschema (läuft in H2 und MySQL)
-- H2-Konsole: http://localhost:8080/h2-console  (JDBC-URL: jdbc:h2:mem:bibliothek, User: sa)
-- Hinweis: Die Spring-Anwendung legt BUCH und AUSLEIHE bereits an. Dieses Skript nutzt
-- daher eigene Tabellennamen mit Präfix UEB_, damit es sich nicht in die Quere kommt.

DROP TABLE IF EXISTS ueb_ausleihe;
DROP TABLE IF EXISTS ueb_mitglied;
DROP TABLE IF EXISTS ueb_buch;

CREATE TABLE ueb_buch (
    id          INT PRIMARY KEY,
    isbn        VARCHAR(20)  NOT NULL UNIQUE,
    titel       VARCHAR(200) NOT NULL,
    autor       VARCHAR(100) NOT NULL,
    jahr        INT,
    genre       VARCHAR(20)  NOT NULL
);

CREATE TABLE ueb_mitglied (
    id          INT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(200) UNIQUE,
    seit        DATE NOT NULL
);

CREATE TABLE ueb_ausleihe (
    id              INT PRIMARY KEY,
    buch_id         INT  NOT NULL REFERENCES ueb_buch (id),
    mitglied_id     INT  NOT NULL REFERENCES ueb_mitglied (id),
    ausgeliehen_am  DATE NOT NULL,
    zurueck_am      DATE
);

INSERT INTO ueb_buch VALUES
  (1, '978-0132350884', 'Clean Code',              'Robert C. Martin',  2008, 'IT'),
  (2, '978-0134685991', 'Effective Java',          'Joshua Bloch',      2018, 'IT'),
  (3, '978-1617298752', 'Spring in Action',        'Craig Walls',       2022, 'IT'),
  (4, '978-3257228007', 'Der Vorleser',            'Bernhard Schlink',  1995, 'ROMAN'),
  (5, '978-3462050318', 'Die Vermessung der Welt', 'Daniel Kehlmann',   2005, 'ROMAN'),
  (6, '978-3442314034', 'Sapiens',                 'Yuval Noah Harari', 2011, 'SACHBUCH');

INSERT INTO ueb_mitglied VALUES
  (1, 'Anna Becker',  'anna@example.org',  DATE '2022-03-01'),
  (2, 'Ben Schulz',   'ben@example.org',   DATE '2023-07-15'),
  (3, 'Carla Weber',  'carla@example.org', DATE '2024-01-10'),
  (4, 'Deniz Yilmaz', NULL,                DATE '2026-11-20');

INSERT INTO ueb_ausleihe VALUES
  (1, 1, 1, DATE '2026-10-01', DATE '2026-10-20'),
  (2, 2, 1, DATE '2026-11-02', NULL),
  (3, 4, 2, DATE '2026-11-10', NULL),
  (4, 1, 3, DATE '2026-11-15', DATE '2026-12-01'),
  (5, 6, 3, DATE '2026-12-01', NULL);
