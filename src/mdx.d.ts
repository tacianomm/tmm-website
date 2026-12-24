declare module '*.mdx' {
  import type { ProjectMeta } from '@/components/Project';
  export const meta: ProjectMeta;
  const Body: (props: { components?: Record<string, unknown> }) => React.JSX.Element;
  export default Body;
}
