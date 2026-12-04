import raw from './demos.json';
import type { Demo, DemosCatalog, Topic } from './types';

export const catalog = raw as DemosCatalog;

export const topics: Topic[] = catalog.topics;
export const demos: Demo[] = catalog.demos;

export function demosOfTopic(slug: string): Demo[] {
  return demos.filter((demo) => demo.topic === slug);
}

export function topicOf(slug: string): Topic | undefined {
  return topics.find((topic) => topic.slug === slug);
}

export function findDemo(id: string): Demo | undefined {
  return demos.find((demo) => demo.id === id);
}

export function displaySql(demo: Demo): string {
  return demo.statements
    .map((statement) => {
      const trimmed = statement.replace(/\s+$/, '').replace(/;\s*$/, '');
      return `${trimmed};`;
    })
    .join('\n\n');
}

export const TOTAL_STATEMENTS = demos.reduce((sum, demo) => sum + demo.statements.length, 0);
