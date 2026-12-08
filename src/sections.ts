import type { Hub, Section } from './types';

export function sectionPayload(hub: Hub, section: Section): unknown {
  switch (section) {
    case 'name':
      return { value: hub.name, workingLabels: hub.workingLabels, shortlist: hub.nameShortlist };
    case 'concept':
      return { value: hub.concept, hook: hub.hook, pillars: hub.pillars };
    case 'features':
      return hub.features;
    case 'philosophy':
      return hub.philosophy;
    case 'multiplayer':
      return hub.multiplayer;
    case 'art':
      return hub.art;
    case 'loops':
      return hub.loops;
    case 'world':
      return hub.world;
    case 'tribute':
      return hub.tribute;
    case 'death':
      return hub.death;
    case 'scope':
      return hub.scope;
    case 'questions':
      return hub.questions;
    case 'risks':
      return hub.risks;
    case 'ip':
      return { value: hub.ipNote };
    case 'ideas':
      return hub.ideas;
    case 'goals':
      return hub.goals;
    case 'plans':
      return hub.plans;
    case 'budget':
      return hub.budget;
    case 'freelancers':
      return { freelancers: hub.budget.freelancers, hirePhases: hub.budget.hirePhases };
    case 'workflow':
      return hub.workflow;
    case 'timeline':
      return hub.timeline;
    case 'decisions':
      return hub.decisions;
    case 'wipes':
      return hub.wipes;
    case 'contentPolicy':
      return hub.contentPolicy;
    case 'housing':
      return hub.housing;
    case 'roadmap':
      return hub.roadmap;
    case 'robrunLoop':
      return hub.robrunLoop;
    case 'robrunConflict':
      return hub.robrunConflict;
  }
}

export function copySection(target: Hub, source: Hub, section: Section) {
  switch (section) {
    case 'name':
      target.name = source.name;
      target.workingLabels = source.workingLabels;
      target.nameShortlist = source.nameShortlist;
      return;
    case 'concept':
      target.concept = source.concept;
      target.hook = source.hook;
      target.pillars = source.pillars;
      return;
    case 'ip':
      target.ipNote = source.ipNote;
      return;
    case 'features':
      target.features = source.features;
      return;
    case 'philosophy':
      target.philosophy = source.philosophy;
      return;
    case 'multiplayer':
      target.multiplayer = source.multiplayer;
      return;
    case 'art':
      target.art = source.art;
      return;
    case 'loops':
      target.loops = source.loops;
      return;
    case 'world':
      target.world = source.world;
      return;
    case 'tribute':
      target.tribute = source.tribute;
      return;
    case 'death':
      target.death = source.death;
      return;
    case 'scope':
      target.scope = source.scope;
      return;
    case 'questions':
      target.questions = source.questions;
      return;
    case 'risks':
      target.risks = source.risks;
      return;
    case 'ideas':
      target.ideas = source.ideas;
      return;
    case 'goals':
      target.goals = source.goals;
      return;
    case 'plans':
      target.plans = source.plans;
      return;
    case 'budget':
      target.budget = source.budget;
      return;
    case 'freelancers':
      target.budget = {
        ...target.budget,
        freelancers: source.budget.freelancers,
        hirePhases: source.budget.hirePhases,
      };
      return;
    case 'workflow':
      target.workflow = source.workflow;
      return;
    case 'timeline':
      target.timeline = source.timeline;
      return;
    case 'decisions':
      target.decisions = source.decisions;
      return;
    case 'wipes':
      target.wipes = source.wipes;
      return;
    case 'contentPolicy':
      target.contentPolicy = source.contentPolicy;
      return;
    case 'housing':
      target.housing = source.housing;
      return;
    case 'roadmap':
      target.roadmap = source.roadmap;
      return;
    case 'robrunLoop':
      target.robrunLoop = source.robrunLoop;
      return;
    case 'robrunConflict':
      target.robrunConflict = source.robrunConflict;
      return;
  }
}
