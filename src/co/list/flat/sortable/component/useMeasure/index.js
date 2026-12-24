import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import Item from './item'

export default function useMeasure({ active, forwardedRef }, { keyExtractor, getItemLayout, numColumns=1, data }) {
    //use getItemLayout for measure calculation, best performance
    const fastCalc = getItemLayout && numColumns==1
    const [headerHeight, setHeaderHeight] = useState(0)

    //or keep layouts of mounted cells, they turn into state only for the time of a drag
    const layoutsRef = useRef(new Map())
    const [layoutMeasures, setMeasures] = useState(()=>new Map())

    const activeRef = useRef(false)
    useLayoutEffect(()=>{
        activeRef.current = active
    })

    //flatlist scroll offset, list is not scrollable during a drag
    const [offset, setOffset] = useState({ x: 0, y: 0 })

    const onTouchStart = (scroll)=>{
        setOffset(scroll)

        if (fastCalc)
            setHeaderHeight(forwardedRef?.current?._listRef?._headerLength || 0)
        else
            setMeasures(new Map([...layoutsRef.current.values()].flat()))
    }

    let measures = layoutMeasures
    if (fastCalc && active) {
        measures = new Map()
        for(const index in data){
            const id = keyExtractor(data[index])
            const { length: height, offset: y } = getItemLayout(data, index)
            
            measures.set(id, {
                x: 0,
                y: y + headerHeight,
                height,
                width: 99999
            })
        }
    }

    //stable on purpose: a new component type would remount every cell
    const CellRendererComponent = useCallback(etc=>{
        const onMeasure = ()=>{
            if (activeRef.current)
                setMeasures(new Map([...layoutsRef.current.values()].flat()))
        }

        return <Item 
            {...etc}
            layoutsRef={layoutsRef}
            onMeasure={onMeasure}
            itemKeyExtractor={keyExtractor} />
    }, [keyExtractor])

    //actions
    const measure = {
        findId: (pos)=>{
            if (!active) return

            for(const [id] of measures){
                const { x, y, width, height } = measure.get(id)

                if (y <= pos.y && (y + height) >= pos.y &&
                    x <= pos.x && (x + width) >= pos.x)
                    return id
            }
        },
        get: (id)=>{
            if (!active) return

            const item = measures.get(id)
            return {
                ...item,
                x: item.x - offset.x,
                y: item.y - offset.y
            }
        }
    }

    return {
        measure,
        onTouchStart,

        ...(!fastCalc ? {
            CellRendererComponent
        } : {})
    }
}