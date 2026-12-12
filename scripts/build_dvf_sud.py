"""Extrait DVF 2019 région Sud : une ligne par vente d'une maison ou d'un appartement.

Source : « Demandes de valeurs foncières géolocalisées » (Etalab, data.gouv.fr), Licence Ouverte 2.0.
Usage : python build_dvf_sud.py dvf-geoloc-2019-regionsud.parquet dvf-sud-2019-ventes.parquet
"""
import sys
import duckdb

src, out = sys.argv[1], sys.argv[2]
DEP = {"4": "Alpes-de-Haute-Provence", "5": "Hautes-Alpes", "6": "Alpes-Maritimes",
       "13": "Bouches-du-Rhône", "83": "Var", "84": "Vaucluse"}
c = duckdb.connect()
c.execute(f"create view t as select * from read_parquet('{src}')")
c.execute("create table dep(code varchar, nom varchar)")
c.executemany("insert into dep values (?, ?)", list(DEP.items()))
c.execute(f"""
copy (
  with v as (
    select id_mutation,
      any_value(nature_mutation) nature,
      strptime(any_value(date_mutation), '%d/%m/%Y')::date date,
      any_value(try_cast(valeur_fonciere as double)) prix,
      count(*) filter (where type_local in ('Maison', 'Appartement')) nloc,
      count(*) filter (where type_local like 'Local industriel%') ncom,
      max(case when type_local in ('Maison', 'Appartement') then type_local end) type,
      max(case when type_local in ('Maison', 'Appartement') then try_cast(surface_reelle_bati as double) end) surface,
      max(case when type_local in ('Maison', 'Appartement') then try_cast(nombre_pieces_principales as double) end) pieces,
      sum(coalesce(try_cast(surface_terrain as double), 0)) terrain,
      count(*) filter (where type_local = 'Dépendance') dependances,
      any_value(code_departement) code_dep,
      any_value(nom_commune) commune,
      avg(try_cast(latitude as double)) lat,
      avg(try_cast(longitude as double)) lon
    from t group by id_mutation)
  select
    v.id_mutation as id,
    v.date,
    dep.nom as departement,
    v.commune,
    v.type,
    v.surface::integer as surface,
    v.pieces::integer as pieces,
    least(v.terrain, 20000)::integer as terrain,
    v.dependances::integer as dependances,
    round(v.lat, 3) as lat,
    round(v.lon, 3) as lon,
    v.prix::integer as prix,
    round(v.prix / 1000, 1) as prix_k,
    (hash(v.id_mutation) % 20 = 0) as reserve_jeu
  from v join dep on dep.code = v.code_dep
  where v.nature = 'Vente' and v.nloc = 1 and v.ncom = 0
    and v.surface between 15 and 300 and v.pieces between 1 and 10
    and v.prix between 20000 and 3000000 and v.prix / v.surface between 500 and 20000
    and v.lat is not null and v.lon is not null
  order by hash(v.id_mutation)
) to '{out}' (format parquet, compression zstd)
""")
print(c.sql(f"select count(*) n, count(*) filter (where reserve_jeu) jeu from '{out}'"))
