import { NeumorphButton } from '../../../shared/ui/NeumorphButton'
import { NeumorphCard } from '../../../shared/ui/NeumorphCard'

type OnboardingModalProps = {
  open: boolean
  onClose: () => void
}

export function OnboardingModal({ open, onClose }: OnboardingModalProps) {
  if (!open) return null

  return (
    <div className="onboarding-backdrop">
      <NeumorphCard className="onboarding-modal">
        <h2>Welcome to Family Tree Visualizer</h2>
        <p>
          This product is focused on the same target area as Agelong Tree: building, exploring and maintaining complex
          genealogy graphs with interactive navigation.
        </p>
        <ul>
          <li>Switch between tree and graph modes.</li>
          <li>Select people to inspect relations and details.</li>
          <li>Load your JSON, generate stress-test data, and export snapshots.</li>
          <li>Use collapse/expand plus zoom/pan for large lineages.</li>
        </ul>
        <NeumorphButton onClick={onClose}>Start Exploring</NeumorphButton>
      </NeumorphCard>
    </div>
  )
}
