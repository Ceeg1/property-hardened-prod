CREATE TABLE properties (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  city text NOT NULL,
  bedrooms integer NOT NULL CHECK (bedrooms >= 0),
  rent integer NOT NULL CHECK (rent >= 0)
);
CREATE TABLE sponsors (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  city text NOT NULL,
  category text NOT NULL,
  active boolean NOT NULL DEFAULT true
);
CREATE TABLE filters (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  label text NOT NULL
);
INSERT INTO properties (name,city,bedrooms,rent) VALUES
 ('Example Oak Apartments','Los Angeles',2,2400),
 ('Example Garden Studio','Pasadena',0,1600);
INSERT INTO sponsors (name,city,category) VALUES
 ('Example Neighborhood Cafe','Los Angeles','Food and drink'),
 ('Example Moving Company','Pasadena','Moving services');
INSERT INTO filters (name,label) VALUES ('city','City'),('bedrooms','Bedrooms'),('max_rent','Maximum monthly rent');
