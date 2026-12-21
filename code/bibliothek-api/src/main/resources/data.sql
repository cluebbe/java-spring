-- Beispieldaten (wird nach dem Schema-Aufbau durch Hibernate ausgeführt)
INSERT INTO buch (isbn, titel, autor, erscheinungsjahr, genre) VALUES
  ('978-0132350884', 'Clean Code', 'Robert C. Martin', 2008, 'IT'),
  ('978-0134685991', 'Effective Java', 'Joshua Bloch', 2018, 'IT'),
  ('978-1617298752', 'Spring in Action', 'Craig Walls', 2022, 'IT'),
  ('978-0201633610', 'Design Patterns', 'Erich Gamma', 1994, 'IT'),
  ('978-3257228007', 'Der Vorleser', 'Bernhard Schlink', 1995, 'ROMAN'),
  ('978-3462050318', 'Die Vermessung der Welt', 'Daniel Kehlmann', 2005, 'ROMAN'),
  ('978-3596905102', 'Der Prozess', 'Franz Kafka', 1925, 'ROMAN'),
  ('978-3442314034', 'Sapiens', 'Yuval Noah Harari', 2011, 'SACHBUCH'),
  ('978-3426281550', 'Der Schwarm', 'Frank Schätzing', 2004, 'KRIMI'),
  ('978-3551551672', 'Harry Potter und der Stein der Weisen', 'J. K. Rowling', 1997, 'KINDERBUCH');

INSERT INTO ausleihe (buch_id, mitglied, ausgeliehen_am, faellig_am, zurueckgegeben_am, verlaengerungen) VALUES
  ((SELECT id FROM buch WHERE isbn = '978-0132350884'), 'anna', DATEADD('DAY', -10, CURRENT_DATE), DATEADD('DAY', 18, CURRENT_DATE), NULL, 0),
  ((SELECT id FROM buch WHERE isbn = '978-3257228007'), 'ben',  DATEADD('DAY', -40, CURRENT_DATE), DATEADD('DAY', -12, CURRENT_DATE), NULL, 0),
  ((SELECT id FROM buch WHERE isbn = '978-0134685991'), 'anna', DATEADD('DAY', -60, CURRENT_DATE), DATEADD('DAY', -32, CURRENT_DATE), DATEADD('DAY', -35, CURRENT_DATE), 0);
