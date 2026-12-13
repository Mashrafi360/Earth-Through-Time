import group from './groups.json'
const category = (k: string) => group[k as keyof typeof group]
import {
  Landmark,
  Users,
  Coins,
  Ship,
  Building2,
  TrainFront,
  Radio,
  Leaf,
  Zap,
  Wheat,
  Flag,
} from 'lucide-react'
import './layers.css'
const choices = [
  ['Political', Landmark, ''],
  ['Population', Users, 'SP.POP.TOTL'],
  ['Economy', Coins, 'NY.GDP.PCAP.KD'],
  ['Trade', Ship, 'NE.TRD.GNFS.ZS'],
  ['Cities', Building2, 'SP.URB.GROW'],
  ['Infrastructure', TrainFront, 'roads'],
  ['Technology', Radio, 'IT.NET.USER.ZS'],
  ['Environment', Leaf, 'AG.LND.FRST.ZS'],
  ['Energy', Zap, 'EG.ELC.ACCS.ZS'],
  ['Agriculture', Wheat, 'AG.LND.AGRI.ZS'],
  ['Events', Flag, 'events'],
] as const
export function Catalog({
  active,
  choose,
}: {
  active: string
  choose: (id: string) => void
}) {
  return (
    <div className="themes">
      {choices.map(([name, Icon, id]) => (
        <button
          key={name}
          aria-pressed={category(active) === category(id)}
          onClick={() => choose(id)}
        >
          <Icon />
          {name}
        </button>
      ))}
    </div>
  )
}
