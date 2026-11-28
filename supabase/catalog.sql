begin;

-- Re-runnable capability update for existing installations.
alter table public.profiles drop constraint if exists profiles_year_check;
alter table public.profiles add constraint profiles_year_check check(year between 0 and 5);
alter table public.opportunities drop constraint if exists opportunities_type_check;
alter table public.opportunities add constraint opportunities_type_check check(type in ('Hackathon','Internship','Competition','Workshop','Career'));
alter table public.opportunities alter column deadline drop not null;

-- Reviewed against the providers' application pages on 28 November 2026.
with reviewed as (
select entry.*, false as sample, labels.mark, labels.color
from (values
  ('Junior Software Engineer','Cin7','Career','Full-time .NET development for junior engineers. Cin7 requires residence in Ahmedabad or Pune, a related degree or equivalent experience, and practical C#/.NET skills.',array[0],array['CSE','ECE','ME'],array['C#','.NET','SQL','JavaScript'],null::date,'Hybrid · Ahmedabad or Pune','Full-time role · See required experience','https://jobs.lever.co/cin7/c896656f-9a8b-4263-add3-553226c73df4/apply'),
  ('Titanic: Machine Learning from Disaster','Kaggle','Competition','Practise binary classification in a beginner competition with a rolling leaderboard.',array[0,1,2,3,4,5],array[]::text[],array['Python','Machine Learning'],null::date,'Online','Practice challenge','https://www.kaggle.com/competitions/titanic'),
  ('AI Agents Course','Hugging Face','Workshop','A free, self-paced course on building AI agents. Follow the course’s onboarding and certification instructions.',array[0,1,2,3,4,5],array[]::text[],array['Python','Machine Learning'],null::date,'Self-paced · Online','Free course and optional certification','https://huggingface.co/learn/agents-course/en/unit0/introduction'),
  ('National AI Agents Hackathon 2026','LearningPanda','Hackathon','Build an AI agent for education in a team of 2–4. Open to students aged 18 or above enrolled at a college or university in India.',array[1,2,3,4,5],array[]::text[],array['Python','Machine Learning'],date '2026-12-15','Online','Free registration · Teams of 2–4','https://www.learningpanda.ai/login?next=%2Fdashboard%2Fhackathon%2Flearningpanda-national-ai-agents-hackathon-2026'),
  ('Student Researcher, 2027','Google','Internship','Research placements for enrolled students with experience in a relevant computing area. See Google Careers for the eligible degrees and application requirements.',array[1,2,3,4,5],array['CSE'],array['Python','Machine Learning','Data Science'],date '2026-12-03','Remote eligible · India','Apply before 4 December 2026','https://www.google.com/about/careers/applications/jobs/results/125423735539671750-student-researcher-2027')
) as entry(title,org,type,description,years,branches,skills,deadline,mode,reward,url)
join (values ('Hugging Face','HF','peach'),('LearningPanda','LP','sage'),('Google','G','blue'),('Kaggle','K','blue'),('Cin7','C7','blue')) as labels(org,mark,color) on labels.org=entry.org
), updated as (
  update public.opportunities existing
  set title=r.title, org=r.org, type=r.type, description=r.description,
      years=r.years, branches=r.branches, skills=r.skills, deadline=r.deadline,
      mode=r.mode, reward=r.reward, sample=r.sample, mark=r.mark, color=r.color
  from reviewed r where existing.url=r.url
)
insert into public.opportunities(title,org,type,description,years,branches,skills,deadline,mode,reward,url,sample,mark,color)
select reviewed.* from reviewed
where not exists (select 1 from public.opportunities existing where existing.url=reviewed.url);

commit;
