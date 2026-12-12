import { Icon } from './Icon'

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className={`flex size-8 items-center justify-center rounded-md ${
        inverted ? 'bg-white/10 text-white' : 'bg-ink text-white'
      }`}>
        <Icon name="ticket" className="size-[18px]" />
      </span>
      <span className={`text-[17px] font-semibold tracking-tight ${inverted ? 'text-white' : 'text-ink'}`}>
        Stagepass
      </span>
    </span>
  )
}
