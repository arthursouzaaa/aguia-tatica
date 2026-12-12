create table materias (
  id serial primary key,
  nome text unique not null
);

create table questoes (
  id serial primary key,
  materia_id int references materias,
  banca text,
  ano int,
  enunciado text not null,
  alternativas jsonb not null,
  correta int not null,
  comentario text
);

create table cards (
  id serial primary key,
  materia_id int references materias,
  frente text not null,
  verso text not null
);

create table respostas (
  id bigserial primary key,
  user_id uuid references auth.users default auth.uid(),
  questao_id int references questoes,
  marcada int,
  acertou boolean,
  criada_em timestamptz default now()
);

create table revisoes_cards (
  user_id uuid references auth.users default auth.uid(),
  card_id int references cards,
  proxima_revisao timestamptz,
  intervalo_dias int default 0,
  primary key (user_id, card_id)
);

alter table respostas enable row level security;
alter table revisoes_cards enable row level security;
create policy "so o dono" on respostas for all using (user_id = auth.uid());
create policy "so o dono" on revisoes_cards for all using (user_id = auth.uid());
-- materias, questoes e cards: habilite RLS com policy de leitura pública (select) quando for usar.