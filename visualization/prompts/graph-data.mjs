// Section numbers are 1-based. The proposed edge names follow the dependency
// map. The prompt cards show the corresponding operation-level contracts.
export const roman = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
export const filters = {
  all: 'All sections',
  height: 'Height & PVC',
  registration: 'Registration & Fees',
  work: 'Workdays & Illness',
  fence: 'Fences & Compost',
  fertilizer: 'Fertilizer cross-ref',
};

const edge = (from, to, label, kind = 'type') => ({ from, to, label, kind });
const route = (id, label, sections, edges) => ({ id, label, sections, edges });
const adopted = {
  folder: 'adopted', title: 'Before', date: 'Adopted 2020/2021',
  sections: [
    ['adopted-mission', 'Mission'],
    ['adopted-participation', 'Participation in the|Community Garden|Program'],
    ['adopted-assignment', 'Plot Assignment|and Fees'],
    ['adopted-plot', 'General Plot|Responsibility'],
    ['adopted-etiquette', 'Gardening Etiquette'],
    ['adopted-enforcement', 'Gardener Expectations,|Notices and Violations'],
  ],
  edges: [
    edge(1, 5, 'MissionContext'),
    edge(2, 3, 'Eligibility'),
    edge(3, 3, 'AssignedPlot'),
    edge(3, 4, 'AssignedPlot'),
    edge(3, 6, 'AssignedPlot'),
    edge(3, 6, 'RegistrationFee'),
    edge(3, 6, 'III.B.7 vs VI.B.8', 'review'),
    edge(4, 6, 'PlotFinding'),
    edge(5, 6, 'ConductFinding'),
    edge(6, 6, 'WorkdayFinding'),
    edge(6, 3, 'EnforcementFinding'),
  ],
  routes: [
    route('run-height', 'Height', [2, 3, 4, 6], ['Eligibility', '3-4', '3-6-AssignedPlot', 'PlotFinding']),
    route('run-registration', 'Registration', [2, 3, 6], ['Eligibility', '3-3', '3-6']),
    route('run-plot-rules', 'Plot rules', [4, 6], ['PlotFinding']),
    route('run-lifecycle', 'Lifecycle', [3, 6], ['WorkdayFinding', 'EnforcementFinding', '3-3']),
    route('run-walkthrough', 'Walkthrough', [1, 2, 3, 5, 6], ['Eligibility', 'MissionContext', 'ConductFinding', '3-6-AssignedPlot']),
  ],
  // Only the third-notice branch of run-lifecycle calls assignment.
  topics: {
    height: { routes: [0, 2] },
    registration: { routes: [1] },
    work: { routes: [3], sections: [6], edges: ['WorkdayFinding'] },
    fence: { routes: [2] },
    fertilizer: { routes: [], sections: [], edges: [] },
  },
};

const proposed = {
  folder: 'proposed', title: 'After', date: 'Proposed Nov 24, 2026',
  sections: [
    ['mission', 'Mission'],
    ['eligibility', 'Eligibility'],
    ['garden-hours', 'Garden Hours'],
    ['plot-assignment', 'Plot Assignment'],
    ['fees', 'Fees'],
    ['plot-responsibility', 'Plot Responsibility'],
    ['etiquette', 'Etiquette'],
    ['gardener-expectations', 'Gardener Expectations'],
    ['notices', 'Notices'],
  ],
  edges: [
    edge(1, 6, 'MissionContext'), edge(1, 7, 'MissionContext'),
    edge(2, 4, 'EligibilityDecision'),
    edge(3, 4, 'GardenProfile'), edge(3, 6, 'GardenProfile'), edge(3, 8, 'GardenProfile'),
    edge(4, 5, 'AssignmentTerm'), edge(4, 6, 'LicensedPlot'), edge(4, 8, 'LicensedPlot'),
    edge(5, 9, 'FeeObligation'),
    edge(5, 9, 'V.A.5 vs IX.8', 'review'),
    edge(6, 8, 'MaintenanceFinding'),
    edge(6, 9, 'PlotComplianceFinding'),
    edge(6, 9, 'FertilizerListCheck'),
    edge(6, 6, 'VI.C.1 vs VI.C.3', 'review'),
    edge(6, 6, 'VI.C.4 vs VI.C.3', 'review'),
    edge(7, 9, 'ConductFinding'),
    edge(8, 6, 'MaintenanceException'),
    edge(8, 9, 'WorkdayStatus'),
    edge(8, 9, 'VIII.6 vs IX', 'review'),
    edge(9, 2, 'LicenseDisposition'), edge(9, 4, 'LicenseDisposition'),
    edge(9, 5, 'DepositDisposition'),
    edge(9, 6, 'IX.6 → VI.E', 'reference'),
  ],
  routes: [
    route('garden-height-route', 'Height', [3, 4, 6, 9], ['3-4', '4-6', 'PlotComplianceFinding', '6-6']),
    route('registration-comparison-route', 'Registration', [3, 4, 5, 9], ['3-4', '4-5', '5-9']),
    route('garden-plot-rules-route', 'Plot rules', [6, 9], ['PlotComplianceFinding', 'VI.C.4 vs VI.C.3']),
    route('garden-lifecycle-route', 'Lifecycle', [3, 4, 5, 6, 8, 9], ['3-8', '8-9', '8-6', 'PlotComplianceFinding', '9-4', '9-5', '4-5']),
    route('garden-workday-route', 'Workday', [3, 8, 9], ['3-8', '8-9']),
    route('garden-simulator', 'Simulator', [1, 2, 3, 4, 5, 6, 7, 8, 9], ['2-4', '3-4', '3-8', '4-5', '4-6', '5-9', '6-6', '6-9', '7-9', '8-9', '9-4', '9-5', '9-6']),
  ],
  topics: {
    height: { routes: [0, 2, 5], edges: ['3-4', '4-6', 'PlotComplianceFinding', '6-6'], sections: [3, 4, 6, 9] },
    registration: { routes: [1] },
    work: { routes: [3, 4, 5], sections: [3, 6, 8, 9], edges: ['3-8', '8-9', '8-6', 'PlotComplianceFinding'] },
    fence: { routes: [2], edges: ['PlotComplianceFinding'] },
    fertilizer: { routes: [5], sections: [6, 9], edges: ['6-9', '9-6'] },
  },
};

export const graphs = [adopted, proposed];
export const promptPath = (graph, id) => `${graph.folder}/prompts/${id}.prompt.md`;

export function spotlight(graph, topic, id) {
  const section = graph.sections.findIndex(([name]) => name === id) + 1;
  const chosenRoute = graph.routes.find((r) => r.id === id);
  if (section) {
    const edges = graph.edges.filter((e) => e.from === section || e.to === section);
    return {
      sections: [section, ...edges.flatMap((e) => [e.from, e.to])],
      routes: graph.routes.filter((r) => r.sections.includes(section)), edges,
    };
  }
  if (!chosenRoute && topic === 'all') return null;
  const filter = chosenRoute || graph.topics[topic];
  const routes = chosenRoute ? [chosenRoute] : filter.routes.map((i) => graph.routes[i]);
  const keys = filter.edges ?? routes.flatMap((r) => r.edges);
  return {
    routes, sections: filter.sections ?? routes.flatMap((r) => r.sections),
    edges: graph.edges.filter(({ from, to, label }) =>
      [label, `${from}-${to}`, `${from}-${to}-${label}`].some((key) => keys.includes(key))),
  };
}
