import { useEffect, useMemo, useState } from 'react'
import { CRS, divIcon, type DivIcon, type LatLngBoundsExpression, type Map as LeafletMap } from 'leaflet'
import {
  CircleMarker,
  ImageOverlay,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  Rectangle,
  Tooltip,
  useMap,
} from 'react-leaflet'
import { BUILDINGS } from '../data/campus'
import { EDGES, edgeKey, edgeLabel } from '../data/graph'
import {
  ALL_NODE_PIXELS,
  BUILDING_FOCUS_BOXES,
  BUILDING_PIXELS,
  buildingFocusBounds,
  buildingLabel,
  CAMPUS_BOUNDS,
  CAMPUS_CENTER,
  IMAGE_BOUNDS,
  MAP_IMAGE,
  pixelBoxToLatLngBounds,
  routeToImagePositions,
  toLeafletPoint,
  walkwayToImagePositions,
  WALKWAY_LINES,
  type LatLngTuple,
} from '../data/campusGeo'
import type { RouteResult } from '../data/pathfinding'

export type MapFocusTarget =
  | { type: 'all' }
  | { type: 'route' }
  | { type: 'building'; id: string }

interface CampusMapProps {
  route: RouteResult | null
  destinationId: string
  focus: MapFocusTarget
  closedEdges?: Set<string>
  accessibleOnly?: boolean
  onBuildingSelect: (id: string) => void
  onPopupClose: (id: string) => void
  onMapReady?: (map: LeafletMap) => void
  onZoomChange?: (zoom: number) => void
  className?: string
}

function markerIcon(label: string, active: boolean): DivIcon {
  const width = Math.max(76, Math.round(label.length * 5.6 + 30))
  return divIcon({
    className: 'campus-label-icon',
    html: `<span class="campus-label${active ? ' is-active' : ''}"><span class="campus-label-dot"></span>${label}</span>`,
    iconSize: [width, 24],
    iconAnchor: [width / 2, 12],
    popupAnchor: [0, -14],
  })
}

function MapFocus({
  bounds,
  focusKey,
  zoomToFeature,
}: {
  bounds: LatLngBoundsExpression | null
  focusKey: string
  zoomToFeature: boolean
}) {
  const map = useMap()

  useEffect(() => {
    map.invalidateSize()
    const target = bounds ?? CAMPUS_BOUNDS
    if (zoomToFeature) {
      map.flyToBounds(target, {
        paddingTopLeft: [90, 90],
        paddingBottomRight: [90, 90],
        maxZoom: 2,
        duration: 0.9,
      })
      return
    }
    map.fitBounds(target, {
      padding: [28, 28],
      maxZoom: 0,
    })
  }, [focusKey, map, bounds, zoomToFeature])

  return null
}

function MapBridge({
  onReady,
  onZoomChange,
}: {
  onReady?: (map: LeafletMap) => void
  onZoomChange?: (zoom: number) => void
}) {
  const map = useMap()

  useEffect(() => {
    onReady?.(map)
    const handleZoom = () => onZoomChange?.(map.getZoom())
    handleZoom()
    map.on('zoomend', handleZoom)
    return () => {
      map.off('zoomend', handleZoom)
    }
  }, [map, onReady, onZoomChange])

  return null
}

export function CampusMap({
  route,
  destinationId,
  focus,
  closedEdges,
  accessibleOnly = false,
  onBuildingSelect,
  onPopupClose,
  onMapReady,
  onZoomChange,
  className = '',
}: CampusMapProps) {
  const [routeHovered, setRouteHovered] = useState(false)
  const routeCoords = useMemo<LatLngTuple[]>(
    () => (route?.found ? routeToImagePositions(route.path) : []),
    [route],
  )

  const roadLines = useMemo(
    () => Object.keys(WALKWAY_LINES).map((key) => ({
      key,
      positions: walkwayToImagePositions(key),
    })),
    [],
  )

  const closedSegments = useMemo(
    () => EDGES.filter((edge) => closedEdges?.has(edgeKey(edge.a, edge.b))).map((edge) => ({
      key: edgeKey(edge.a, edge.b),
      label: edgeLabel(edge),
      positions: walkwayToImagePositions(edgeKey(edge.a, edge.b)),
    })),
    [closedEdges],
  )

  const routeBounds = useMemo<[LatLngTuple, LatLngTuple] | null>(() => {
    if (routeCoords.length < 2) return null
    const lats = routeCoords.map((coord) => coord[0])
    const lngs = routeCoords.map((coord) => coord[1])
    return [
      [Math.min(...lats) - 90, Math.min(...lngs) - 90],
      [Math.max(...lats) + 90, Math.max(...lngs) + 90],
    ]
  }, [routeCoords])

  const focusBounds = useMemo<LatLngBoundsExpression | null>(() => {
    if (focus.type === 'building') {
      return buildingFocusBounds(focus.id) ?? buildingFocusBounds(destinationId) ?? IMAGE_BOUNDS
    }
    if (focus.type === 'route') return routeBounds ?? IMAGE_BOUNDS
    return IMAGE_BOUNDS
  }, [focus, destinationId, routeBounds])

  const activeBounds = useMemo<LatLngTuple[] | null>(() => {
    const id = focus.type === 'building' ? focus.id : destinationId
    const box = BUILDING_FOCUS_BOXES[id]
    return box ? pixelBoxToLatLngBounds(box) : null
  }, [focus, destinationId])

  const focusKey = useMemo(() => {
    if (focus.type === 'building') return `building:${focus.id}`
    if (focus.type === 'route') return `route:${route?.path.join('-') ?? ''}`
    return 'all'
  }, [focus, route])

  const startPoint = route?.found && route.path[0] && ALL_NODE_PIXELS[route.path[0]]
    ? toLeafletPoint(ALL_NODE_PIXELS[route.path[0]])
    : null
  const endPoint = route?.found && route.path.length > 0 && ALL_NODE_PIXELS[route.path[route.path.length - 1]]
    ? toLeafletPoint(ALL_NODE_PIXELS[route.path[route.path.length - 1]])
    : null

  return (
    <MapContainer
      crs={CRS.Simple}
      center={CAMPUS_CENTER}
      zoom={-1}
      minZoom={-2}
      maxZoom={2}
      scrollWheelZoom={false}
      attributionControl={false}
      className={`h-full w-full ${className}`}
    >
      <ImageOverlay url={MAP_IMAGE} bounds={IMAGE_BOUNDS} />

      {roadLines.map((line) => (
        <Polyline
          key={`road-${line.key}`}
          positions={line.positions}
          className="campus-road-line"
          pathOptions={{
            color: '#8c6f43',
            weight: 2,
            opacity: 0.42,
            dashArray: '4 6',
            interactive: false,
          }}
        />
      ))}

      <Rectangle
        bounds={IMAGE_BOUNDS}
        pathOptions={{
          color: '#9b1c1c',
          weight: 2,
          dashArray: '7 7',
          fillOpacity: 0,
        }}
      />

      {activeBounds && (
        <Rectangle
          bounds={activeBounds}
          className="campus-building-focus"
          pathOptions={{
            color: '#c8a55b',
            weight: 2,
            dashArray: '6 5',
            fillColor: '#c8a55b',
            fillOpacity: 0.12,
          }}
        />
      )}

      {closedSegments.map((segment) => (
        <Polyline
          key={`closed-${segment.key}`}
          positions={segment.positions}
          className="campus-closed-line"
          pathOptions={{
            color: '#dc2626',
            weight: 10,
            opacity: 0.85,
            dashArray: '3 9',
            lineCap: 'round',
          }}
        >
          <Tooltip direction="top" sticky>
            Closed walkway: {segment.label}
          </Tooltip>
        </Polyline>
      ))}

      {routeCoords.length > 1 && (
        <>
          <Polyline
            key={`route-halo-${route?.path.join('-') ?? ''}`}
            positions={routeCoords}
            className="campus-route-halo"
            eventHandlers={{
              mouseover: () => setRouteHovered(true),
              mouseout: () => setRouteHovered(false),
            }}
            pathOptions={{
              color: '#fffdf9',
              weight: routeHovered ? 17 : 13,
              opacity: routeHovered ? 1 : 0.75,
              dashArray: '1 12',
              lineCap: 'round',
            }}
          />
          <Polyline
            key={`route-line-${route?.path.join('-') ?? ''}`}
            positions={routeCoords}
            className="campus-route-line"
            eventHandlers={{
              mouseover: () => setRouteHovered(true),
              mouseout: () => setRouteHovered(false),
            }}
            pathOptions={{
              color: '#9b1c1c',
              weight: routeHovered ? 11 : 8,
              opacity: routeHovered ? 1 : 0.95,
              dashArray: '1 12',
              lineCap: 'round',
            }}
          >
            <Tooltip direction="top" sticky>
              {accessibleOnly ? 'Step-free least-time route' : 'Least-time route'}
            </Tooltip>
          </Polyline>
        </>
      )}

      {startPoint && (
        <CircleMarker
          center={startPoint}
          className="campus-start-dot"
          radius={6}
          pathOptions={{ color: '#ffffff', weight: 1.5, fillColor: '#9b1c1c', fillOpacity: 1 }}
        >
          <Tooltip permanent direction="top" offset={[0, -6]}>
            Start
          </Tooltip>
        </CircleMarker>
      )}

      {endPoint && (
        <CircleMarker
          center={endPoint}
          className="campus-end-dot"
          radius={7}
          pathOptions={{ color: '#ffffff', weight: 1.5, fillColor: '#c8a55b', fillOpacity: 1 }}
        >
          <Tooltip permanent direction="top" offset={[0, -7]}>
            Destination
          </Tooltip>
        </CircleMarker>
      )}

      {BUILDINGS.map((building) => {
        const pixel = BUILDING_PIXELS[building.id]
        if (!pixel) return null
        const label = buildingLabel(building.id)
        const active = building.id === destinationId
        return (
          <Marker
            key={building.id}
            position={toLeafletPoint(pixel)}
            icon={markerIcon(label, active)}
            eventHandlers={{
              click: () => onBuildingSelect(building.id),
              popupclose: () => onPopupClose(building.id),
            }}
          >
            <Popup>
              <div className="campus-popup">
                <span className="campus-popup-kicker">Campus location</span>
                <strong>{label}</strong>
                <span>{building.name} · {building.category}</span>
              </div>
            </Popup>
          </Marker>
        )
      })}

      <MapBridge onReady={onMapReady} onZoomChange={onZoomChange} />
      <MapFocus
        bounds={focusBounds}
        focusKey={focusKey}
        zoomToFeature={focus.type === 'building'}
      />
    </MapContainer>
  )
}
