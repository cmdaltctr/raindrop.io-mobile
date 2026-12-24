import { useLayoutEffect } from 'react'
import { View } from 'react-native'

export default function SortableItem({ cellKey, item, layoutsRef, onMeasure, itemKeyExtractor, style, onLayout, onFocusCapture, children }) {
    useLayoutEffect(()=>{
        const layouts = layoutsRef.current
        return ()=>layouts.delete(cellKey)
    }, [layoutsRef, cellKey])

    const onCellLayout = (e)=>{
        if (onLayout) onLayout(e)

        const { x, y, width, height } = e.nativeEvent.layout
        const items = Array.isArray(item) ? item : [item]
        const columnWidth = (width / items.length)

        layoutsRef.current.set(cellKey, items.map((item, column)=>[
            itemKeyExtractor(item),
            {
                width: columnWidth,
                height,
                y,
                x: x + columnWidth * column
            }
        ]))
        onMeasure()
    }

    return (
        <View
            style={style}
            onLayout={onCellLayout}
            onFocusCapture={onFocusCapture}>
            {children}
        </View>
    )
}