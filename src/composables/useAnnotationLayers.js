// composables/useAnnotationLayers.js
import { useViewerInstance } from '@/composables/useViewerInstance'

export function useAnnotationLayers() {
    const viewerControls = useViewerInstance()

    const updateLayerVisibility = (layerId, visible) => {
        // Use library's annotations from viewerControls
        const annotations = viewerControls.annotations?.value || []
        const layer = annotations.find(l => l.id === layerId)
        const isCurrentlyVisible = layer?.visible !== false

        // `annotations` is readonly, so visibility must go through the library's
        // toggle. Only toggle when the state differs, so "show/hide all" is idempotent.
        if (layer && isCurrentlyVisible !== visible) {
            viewerControls.toggleLayerVisibility(layerId)
        }
    }

    return {
        updateLayerVisibility
    }
}
