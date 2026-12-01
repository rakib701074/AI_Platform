import { REQUEST_NODES } from '../../data/visualDemos'
import { buildSequence } from '../../lib/sequence'
import FlowScene from './FlowScene'

// 3D Lab demo "How a Website Request Works": thin wrapper over the reusable FlowScene.
const SEQUENCE = buildSequence(REQUEST_NODES.length, 'roundtrip')

interface Props {
  step: number
  playing: boolean
  speed: number
  onAdvance: () => void
  selected: number
  onSelect: (i: number) => void
}

export default function RequestScene(props: Props) {
  return <FlowScene {...props} nodes={REQUEST_NODES} sequence={SEQUENCE} responseFrom={REQUEST_NODES.length} />
}
