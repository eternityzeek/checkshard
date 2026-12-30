import { Link } from 'react-router'

export default function EmptyPage({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <h1 className="text-2xl font-bold">{title}</h1>
      <div className="shard mt-6 border border-dashed border-line p-8">
        <p className="text-muted">{text}</p>
        <Link to="/new" className="mt-4 inline-block text-accent underline">Start a new audit</Link>
      </div>
    </div>
  )
}
