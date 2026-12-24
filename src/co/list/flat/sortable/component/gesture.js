import { usePanGesture } from 'react-native-gesture-handler'
import { useDerivedValue } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { longPressTimeout } from 'modules/native'

//system "touch & hold delay", 500 at least
const activateAfterLongPress = Math.max(500, longPressTimeout)

export default function useSortableGesture({ sortEnabled, scroll, onTouchStart, onTouchEnd, windowX, windowY }) {
    //android re-arms a failed pan for every next finger, so the one that lands
    //while another scrolls the list would start a drag in the middle of a scroll
    const enabled = useDerivedValue(()=>sortEnabled !== false && !scroll.dragging.get())

    return usePanGesture({
        enabled,
        activateAfterLongPress,
        onActivate: ({ x, y }) => {
            windowX.set(x)
            windowY.set(y)

            scheduleOnRN(onTouchStart, { x, y }, { x: scroll.x.get(), y: scroll.y.get() })
        },
        onUpdate: ({ x, y }) => {
            windowX.set(x)
            windowY.set(y)
        },
        onTouchesUp: ({ x, y }) => {
            scheduleOnRN(onTouchEnd, { x, y })
        },
        onTouchesCancel: ()=>{
            scheduleOnRN(onTouchEnd)
        }
    })
}