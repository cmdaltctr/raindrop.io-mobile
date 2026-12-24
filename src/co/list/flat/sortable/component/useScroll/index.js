import { useSharedValue, useAnimatedScrollHandler } from 'react-native-reanimated'

export default function useScroll({ contentOffset }) {
    const x = useSharedValue(contentOffset?.x || 0)
    const y = useSharedValue(contentOffset?.y || 0)
    const dragging = useSharedValue(false)

    const onScroll = useAnimatedScrollHandler({
        onScroll: ({ contentOffset })=>{
            x.set(contentOffset.x)
            y.set(contentOffset.y)
        },
        onBeginDrag: ()=>{
            dragging.set(true)
        },
        onEndDrag: ()=>{
            dragging.set(false)
        }
    })

    return { scroll: { x, y, dragging }, onScroll }
}