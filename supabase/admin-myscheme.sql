-- The scheme's page name on myScheme (myscheme.gov.in/schemes/<name>). Safe to run more than once.
alter table schemes add column if not exists my text;
