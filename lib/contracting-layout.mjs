import { applyContractingDesign } from './contracting-design.mjs';
import { addOpportunityLinks } from './opportunity-links.mjs';

export function renderContractingPage(path, source) {
  return addOpportunityLinks(path, applyContractingDesign(path, source));
}
