declare module '*.mdx' {
  let MDXComponent: (props: any) => JSX.Element
  export default MDXComponent
}

declare module "@mdx-js/react" {
    
  type MDXProps = {
    children: React.ReactNode
    components: { [key:? string]: React.FC<any>,  }
  }
  export class MDXProvider extends React.Component<MDXProps> {}
}
