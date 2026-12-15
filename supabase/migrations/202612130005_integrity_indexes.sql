create unique index profiles_single_row on public.profiles ((true));

create index project_relations_related_project on public.project_relations (related_project_id);
