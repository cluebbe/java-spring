-- Lektion 8 – Lösungen zu den SQL-Übungen (Schema: 01-schema.sql)

-- 1) Alle IT-Bücher, neueste zuerst
SELECT titel, jahr FROM ueb_buch WHERE genre = 'IT' ORDER BY jahr DESC;

-- 2) Bücher, deren Titel "Code" oder "Java" enthält
SELECT * FROM ueb_buch WHERE titel LIKE '%Code%' OR titel LIKE '%Java%';

-- 3) Anzahl Bücher je Genre (nur Genres mit mehr als einem Buch)
SELECT genre, COUNT(*) AS anzahl
FROM ueb_buch
GROUP BY genre
HAVING COUNT(*) > 1;

-- 4) INSERT: neues Buch
INSERT INTO ueb_buch (id, isbn, titel, autor, jahr, genre)
VALUES (7, '978-0201633610', 'Design Patterns', 'Erich Gamma', 1994, 'IT');

-- 5) UPDATE: Titel korrigieren
UPDATE ueb_buch SET titel = 'Spring in Action, 6th Edition' WHERE id = 3;

-- 6) DELETE: Mitglieder ohne E-Mail, die nie ausgeliehen haben
DELETE FROM ueb_mitglied
WHERE email IS NULL
  AND id NOT IN (SELECT mitglied_id FROM ueb_ausleihe);

-- 7) INNER JOIN: offene Ausleihen mit Buchtitel und Mitgliedsname
SELECT m.name, b.titel, a.ausgeliehen_am
FROM ueb_ausleihe a
JOIN ueb_buch b     ON b.id = a.buch_id
JOIN ueb_mitglied m ON m.id = a.mitglied_id
WHERE a.zurueck_am IS NULL
ORDER BY a.ausgeliehen_am;

-- 8) LEFT JOIN: alle Bücher mit Anzahl Ausleihen (auch 0)
SELECT b.titel, COUNT(a.id) AS ausleihen
FROM ueb_buch b
LEFT JOIN ueb_ausleihe a ON a.buch_id = b.id
GROUP BY b.id, b.titel
ORDER BY ausleihen DESC, b.titel;

-- 9) Bonus: Welches Mitglied hat am meisten ausgeliehen?
SELECT m.name, COUNT(*) AS anzahl
FROM ueb_ausleihe a
JOIN ueb_mitglied m ON m.id = a.mitglied_id
GROUP BY m.id, m.name
ORDER BY anzahl DESC
LIMIT 1;

-- 9b) Variante ohne LIMIT: zeigt bei Gleichstand ALLE Mitglieder mit den meisten Ausleihen
SELECT m.name, COUNT(*) AS anzahl
FROM ueb_ausleihe a
JOIN ueb_mitglied m ON m.id = a.mitglied_id
GROUP BY m.id, m.name
HAVING COUNT(*) = (SELECT MAX(c) FROM (SELECT COUNT(*) AS c FROM ueb_ausleihe GROUP BY mitglied_id) t);
