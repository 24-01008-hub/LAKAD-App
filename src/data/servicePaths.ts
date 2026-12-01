import { BUILDING_BY_ID } from './campus'
import { findShortestPath, type RouteOptions, type RouteResult } from './pathfinding'
import type { CampusQuery } from './services'

export type QueueLevel = 'light' | 'normal' | 'heavy'

export interface ServiceStep {
  title: string
  detail: string
  buildingId: string
  office?: string
  floor?: string
  minutes: number
  queueSensitive?: boolean
}

export interface ServicePath {
  serviceId: string
  overview: string
  requirements: string[]
  queueHint: string
  steps: ServiceStep[]
}

export const QUEUE_PRESETS: Record<QueueLevel, { label: string; multiplier: number; note: string }> = {
  light: { label: 'Light lineup', multiplier: 0.6, note: '1–2 people ahead at each counter.' },
  normal: { label: 'Normal lineup', multiplier: 1, note: 'Typical campus traffic.' },
  heavy: { label: 'Heavy lineup', multiplier: 2.4, note: 'Long queues during enrollment peaks.' },
}

export const SERVICE_PATHS: Record<string, ServicePath> = {
  enrollment: {
    serviceId: 'enrollment',
    overview: 'Complete enrollment in four stops: registrar, advising, college approval, then final submission.',
    requirements: ['Student number or applicant ID', 'Valid ID photo', 'Previous school records if transferring'],
    queueHint: 'Enrollment peaks make registrar and advising lines the longest.',
    steps: [
      {
        title: 'Get the enrollment form',
        detail: 'At the Registrar / Records desk, request the enrollment form and confirm your program code.',
        buildingId: 'student-services',
        office: 'Registrar / Records',
        floor: '1st floor',
        minutes: 7,
        queueSensitive: true,
      },
      {
        title: 'Confirm your subjects with guidance',
        detail: 'Bring the form to Guidance & Counseling for subject load and prerequisite checking.',
        buildingId: 'student-services',
        office: 'Guidance & Counseling',
        floor: '2nd floor',
        minutes: 9,
        queueSensitive: true,
      },
      {
        title: 'Secure college approval',
        detail: 'For engineering programs, have the Dean of Engineering sign the advising sheet at AEB.',
        buildingId: 'aeb',
        office: 'Dean of Engineering',
        floor: '2nd floor',
        minutes: 8,
        queueSensitive: true,
      },
      {
        title: 'Submit and claim your enrollment slip',
        detail: 'Return to the Registrar / Records desk to submit the signed form and claim your slip.',
        buildingId: 'student-services',
        office: 'Registrar / Records',
        floor: '1st floor',
        minutes: 6,
        queueSensitive: true,
      },
    ],
  },
  'student-id': {
    serviceId: 'student-id',
    overview: 'Process your student ID at the ICT Office inside the FDC / Gymnasium.',
    requirements: ['Student number', 'One valid ID photo', 'Proof of enrollment'],
    queueHint: 'ID issuance gets busiest during the first two weeks of term.',
    steps: [
      {
        title: 'Register at the ICT Office',
        detail: 'Inside the Fitness Development Center, submit your details and ID photo at the ICT desk.',
        buildingId: 'fdc',
        office: 'ICT Office',
        floor: 'Ground floor',
        minutes: 7,
        queueSensitive: true,
      },
      {
        title: 'Pay and wait for printing',
        detail: 'Settle the ID fee if applicable, then wait for your name to be called for encoding and printing.',
        buildingId: 'fdc',
        office: 'ICT Office',
        floor: 'Ground floor',
        minutes: 9,
        queueSensitive: true,
      },
    ],
  },
  'released-id': {
    serviceId: 'released-id',
    overview: 'Check ID status and claim a released ID at the ICT Office in Building #11.',
    requirements: ['Student number', 'Claim stub or valid ID'],
    queueHint: 'Release lines build up after class hours.',
    steps: [
      {
        title: 'Inquire at the ICT Office',
        detail: 'Give your student number to the ICT staff to confirm that your ID is ready for release.',
        buildingId: 'fdc',
        office: 'ICT Office',
        floor: 'Ground floor',
        minutes: 4,
        queueSensitive: true,
      },
      {
        title: 'Claim your ID',
        detail: 'Present your claim stub or valid ID, then sign the release log.',
        buildingId: 'fdc',
        office: 'ICT Office',
        floor: 'Ground floor',
        minutes: 4,
        queueSensitive: true,
      },
    ],
  },
  'school-records': {
    serviceId: 'school-records',
    overview: 'Request transcripts, certifications, and school records at the Registrar / Records desk.',
    requirements: ['Student number', 'Valid ID', 'Purpose of request'],
    queueHint: 'Transcript requests take longer near graduation and clearing periods.',
    steps: [
      {
        title: 'Submit the request slip',
        detail: 'State the record you need and the purpose at the Registrar / Records desk.',
        buildingId: 'student-services',
        office: 'Registrar / Records',
        floor: '1st floor',
        minutes: 6,
        queueSensitive: true,
      },
      {
        title: 'Wait for processing and claim',
        detail: 'Return to the same counter when your name is called to verify and claim the document.',
        buildingId: 'student-services',
        office: 'Registrar / Records',
        floor: '1st floor',
        minutes: 8,
        queueSensitive: true,
      },
    ],
  },
  discipline: {
    serviceId: 'discipline',
    overview: 'Resolve discipline matters and claim IDs held by security at the Disciplinary Office.',
    requirements: ['Valid ID', 'Incident or confiscation reference'],
    queueHint: 'Clearance-related discipline cases queue up before semester end.',
    steps: [
      {
        title: 'Report to the Disciplinary Office',
        detail: 'Explain your concern and present the reference given by security personnel.',
        buildingId: 'fdc',
        office: 'Disciplinary Office',
        floor: 'Inside FDC',
        minutes: 8,
        queueSensitive: true,
      },
      {
        title: 'Complete the release form',
        detail: 'Accomplish the required form and wait for the staff to release the confiscated ID.',
        buildingId: 'fdc',
        office: 'Disciplinary Office',
        floor: 'Inside FDC',
        minutes: 6,
        queueSensitive: true,
      },
    ],
  },
  clearance: {
    serviceId: 'clearance',
    overview: 'Process student clearance at the Student Services Center, 1st floor.',
    requirements: ['Student ID', 'Clearance slip', 'Signed department clearances'],
    queueHint: 'Clearance lines are heaviest during final week of classes.',
    steps: [
      {
        title: 'Submit your clearance slip',
        detail: 'Hand over your completed slip to the clearance desk for checking of signatories.',
        buildingId: 'student-services',
        office: 'Clearance Desk',
        floor: '1st floor',
        minutes: 6,
        queueSensitive: true,
      },
      {
        title: 'Claim your stamped clearance',
        detail: 'Wait for validation and receive your stamped clearance copy.',
        buildingId: 'student-services',
        office: 'Clearance Desk',
        floor: '1st floor',
        minutes: 5,
        queueSensitive: true,
      },
    ],
  },
  guidance: {
    serviceId: 'guidance',
    overview: 'Talk to a guidance counselor on the 2nd floor of the Student Services Center.',
    requirements: ['Student number', 'Concern or advising form'],
    queueHint: 'Walk-in counseling fills up quickly during registration.',
    steps: [
      {
        title: 'Get a queue number',
        detail: 'Register your name and concern at the Guidance & Counseling desk.',
        buildingId: 'student-services',
        office: 'Guidance & Counseling',
        floor: '2nd floor',
        minutes: 4,
        queueSensitive: true,
      },
      {
        title: 'Meet your counselor',
        detail: 'Discuss your academic or personal concern and note any follow-up instructions.',
        buildingId: 'student-services',
        office: 'Guidance & Counseling',
        floor: '2nd floor',
        minutes: 12,
        queueSensitive: true,
      },
    ],
  },
  'engineering-dean': {
    serviceId: 'engineering-dean',
    overview: 'Request engineering approvals at AEB and check AVR availability on the ground floor.',
    requirements: ['Approval form', 'Student or faculty ID'],
    queueHint: 'Dean approval is slowest near project submission deadlines.',
    steps: [
      {
        title: 'Check AVR availability',
        detail: 'Ask the AVR custodian on the 1st floor about schedules and equipment requirements.',
        buildingId: 'aeb',
        office: 'Audio Visual Room',
        floor: '1st floor',
        minutes: 4,
        queueSensitive: true,
      },
      {
        title: 'Secure the dean’s signature',
        detail: 'Bring your form to the Dean of Engineering on the 2nd floor for approval.',
        buildingId: 'aeb',
        office: 'Dean of Engineering',
        floor: '2nd floor',
        minutes: 8,
        queueSensitive: true,
      },
    ],
  },
  'fine-arts': {
    serviceId: 'fine-arts',
    overview: 'Inquire about design courses and studio access at the College of Fine Arts and Design.',
    requirements: ['Student ID', 'Portfolio or course inquiry'],
    queueHint: 'Studio inquiries peak during enrollment week.',
    steps: [
      {
        title: 'Visit the CFAD office',
        detail: 'Ask about design courses, studio slots, and requirements on the 2nd floor of AEB.',
        buildingId: 'aeb',
        office: 'College of Fine Arts and Design',
        floor: '2nd floor',
        minutes: 7,
        queueSensitive: true,
      },
    ],
  },
  research: {
    serviceId: 'research',
    overview: 'Get thesis support from the Dean of Research and access research labs at STEER HUB.',
    requirements: ['Research proposal', 'Faculty endorsement', 'Student ID'],
    queueHint: 'Lab scheduling gets crowded near thesis defense season.',
    steps: [
      {
        title: 'Consult the Dean of Research',
        detail: 'Submit your proposal and ask for thesis support on the 3rd floor of STEER HUB.',
        buildingId: 'steer-hub',
        office: 'Dean of Research',
        floor: '3rd floor',
        minutes: 9,
        queueSensitive: true,
      },
      {
        title: 'Schedule lab access',
        detail: 'Confirm equipment availability with the research lab coordinator on the 2nd floor.',
        buildingId: 'steer-hub',
        office: 'Research Laboratories',
        floor: '2nd floor',
        minutes: 6,
        queueSensitive: true,
      },
    ],
  },
  cet: {
    serviceId: 'cet',
    overview: 'Handle CET course concerns at the CET Building and get lab access on the 1st floor.',
    requirements: ['Student ID', 'Course or lab request'],
    queueHint: 'Lab access requests are longest at the start of laboratory classes.',
    steps: [
      {
        title: 'See the CET Dean',
        detail: 'Raise course concerns and secure approvals on the 2nd floor of Building #4.',
        buildingId: 'cet',
        office: 'CET Dean',
        floor: '2nd floor',
        minutes: 7,
        queueSensitive: true,
      },
      {
        title: 'Request lab access',
        detail: 'Present your approval slip at the engineering labs on the 1st floor.',
        buildingId: 'cet',
        office: 'Engineering Labs',
        floor: '1st floor',
        minutes: 5,
        queueSensitive: true,
      },
    ],
  },
  cics: {
    serviceId: 'cics',
    overview: 'Resolve CICS course concerns and request computing lab access in Building #13.',
    requirements: ['Student ID', 'Course or lab request'],
    queueHint: 'Computing lab desks get busy before programming deadlines.',
    steps: [
      {
        title: 'Consult the CICS Dean',
        detail: 'Bring course concerns and approval requests to the 2nd floor.',
        buildingId: 'cics',
        office: 'CICS Dean',
        floor: '2nd floor',
        minutes: 7,
        queueSensitive: true,
      },
      {
        title: 'Request a lab slot',
        detail: 'Confirm computer use and lab schedule at the computing labs on the 1st floor.',
        buildingId: 'cics',
        office: 'Computing Labs',
        floor: '1st floor',
        minutes: 5,
        queueSensitive: true,
      },
    ],
  },
  rgr: {
    serviceId: 'rgr',
    overview: 'Attend general education classes in the Ralph G. Recto Building.',
    requirements: ['Class schedule', 'Student ID'],
    queueHint: 'Room entry is quickest if you arrive before the bell.',
    steps: [
      {
        title: 'Go to your assigned room',
        detail: 'Check the room posting in the RGR Building and proceed to your scheduled lecture.',
        buildingId: 'rgr',
        floor: 'Check room posting',
        minutes: 3,
      },
    ],
  },
  gym: {
    serviceId: 'gym',
    overview: 'Access the gym and PE services at the Fitness Development Center.',
    requirements: ['Student ID', 'PE class schedule'],
    queueHint: 'The FDC front desk is busiest before PE classes.',
    steps: [
      {
        title: 'Log in at the FDC front desk',
        detail: 'Present your ID at the ground floor desk to record gym or PE access.',
        buildingId: 'fdc',
        office: 'FDC Front Desk',
        floor: 'Ground floor',
        minutes: 4,
        queueSensitive: true,
      },
      {
        title: 'Report to the PE Department',
        detail: 'Confirm your PE schedule or sports assignment with the PE staff.',
        buildingId: 'fdc',
        office: 'PE Department',
        floor: 'Ground floor',
        minutes: 4,
        queueSensitive: true,
      },
    ],
  },
  event: {
    serviceId: 'event',
    overview: 'Book a venue or multi-purpose hall through the FDC front desk.',
    requirements: ['Event request form', 'Approved activity proposal', 'Organization ID'],
    queueHint: 'Venue requests take longer during school events and programs.',
    steps: [
      {
        title: 'Submit the booking request',
        detail: 'Give your activity proposal and preferred dates to the FDC front desk.',
        buildingId: 'fdc',
        office: 'FDC Front Desk',
        floor: 'Ground floor',
        minutes: 8,
        queueSensitive: true,
      },
      {
        title: 'Claim the approved schedule',
        detail: 'Return to the desk to receive your confirmed venue time slot.',
        buildingId: 'fdc',
        office: 'FDC Front Desk',
        floor: 'Ground floor',
        minutes: 4,
        queueSensitive: true,
      },
    ],
  },
  pfmo: {
    serviceId: 'pfmo',
    overview: 'File facilities and property requests at PFMO on the 1st floor of Building #12.',
    requirements: ['Facilities request form', 'Room or property details'],
    queueHint: 'Repair requests spike after heavy weather and school events.',
    steps: [
      {
        title: 'Submit your request',
        detail: 'Describe the repair or property concern to PFMO staff on the 1st floor.',
        buildingId: 'rgo',
        office: 'PFMO',
        floor: '1st floor',
        minutes: 7,
        queueSensitive: true,
      },
      {
        title: 'Get the job reference',
        detail: 'Note the request number and expected inspection window from the desk.',
        buildingId: 'rgo',
        office: 'PFMO',
        floor: '1st floor',
        minutes: 3,
        queueSensitive: true,
      },
    ],
  },
  rgo: {
    serviceId: 'rgo',
    overview: 'Get signatories and resource generation documents on the 2nd floor of Building #12.',
    requirements: ['Documents for signature', 'Student or organization ID'],
    queueHint: 'Signatory lines are longest near activity deadlines.',
    steps: [
      {
        title: 'Submit documents for review',
        detail: 'Hand your documents to RGO Admin on the 2nd floor for checking.',
        buildingId: 'rgo',
        office: 'RGO Admin',
        floor: '2nd floor',
        minutes: 6,
        queueSensitive: true,
      },
      {
        title: 'Claim signed documents',
        detail: 'Wait for review and collect your stamped copies.',
        buildingId: 'rgo',
        office: 'RGO Admin',
        floor: '2nd floor',
        minutes: 5,
        queueSensitive: true,
      },
    ],
  },
  rotc: {
    serviceId: 'rotc',
    overview: 'Inquire about ROTC enrollment and training schedules in Building #12.',
    requirements: ['Student ID', 'ROTC inquiry form if available'],
    queueHint: 'ROTC lines grow during the first week of training registration.',
    steps: [
      {
        title: 'Report to the ROTC Office',
        detail: 'Ask about enrollment, training schedules, and requirements on the 2nd floor.',
        buildingId: 'rgo',
        office: 'ROTC Office',
        floor: '2nd floor',
        minutes: 7,
        queueSensitive: true,
      },
    ],
  },
  waiting: {
    serviceId: 'waiting',
    overview: 'Wait for a class or appointment at the Waiting Lounge beside the Student Services Center.',
    requirements: ['Class or appointment schedule'],
    queueHint: 'Seats fill up between classes.',
    steps: [
      {
        title: 'Settle in at the Waiting Lounge',
        detail: 'Use Building #7 while waiting for your next class or appointment.',
        buildingId: 'waiting-lounge',
        minutes: 2,
      },
    ],
  },
  'student-lounge': {
    serviceId: 'student-lounge',
    overview: 'Study or rest at the Student Lounge in Building #10.',
    requirements: ['Student ID'],
    queueHint: 'Lounge use is usually unrestricted.',
    steps: [
      {
        title: 'Enter the Student Lounge',
        detail: 'Find a seat and use the study or resting area in Building #10.',
        buildingId: 'student-lounge',
        minutes: 2,
      },
    ],
  },
  'second-lounge': {
    serviceId: 'second-lounge',
    overview: 'Use the second Student Lounge near STEER HUB in Building #14.',
    requirements: ['Student ID'],
    queueHint: 'Lounge use is usually unrestricted.',
    steps: [
      {
        title: 'Enter the second Student Lounge',
        detail: 'Walk a short distance from STEER HUB to Building #14.',
        buildingId: 'second-lounge',
        minutes: 2,
      },
    ],
  },
  entrance: {
    serviceId: 'entrance',
    overview: 'Get a visitor pass at the Guard House by the Pedestrian Entrance.',
    requirements: ['Valid ID', 'Purpose of visit'],
    queueHint: 'Visitor lines build up at the start of office hours.',
    steps: [
      {
        title: 'Register at the Guard House',
        detail: 'Present a valid ID, state your purpose, and log in as a visitor.',
        buildingId: 'entrance',
        office: 'Guard House',
        floor: 'Ground floor',
        minutes: 3,
        queueSensitive: true,
      },
      {
        title: 'Collect your visitor pass',
        detail: 'Wear the pass while on campus and return it at the gate when leaving.',
        buildingId: 'entrance',
        office: 'Guard House',
        floor: 'Ground floor',
        minutes: 2,
        queueSensitive: true,
      },
    ],
  },
}

export interface WalkTimelineItem {
  kind: 'walk'
  id: string
  title: string
  detail: string
  minutes: number
  distanceMeters: number
  route: RouteResult
}

export interface CounterTimelineItem {
  kind: 'counter'
  id: string
  title: string
  detail: string
  buildingId: string
  office?: string
  floor?: string
  minutes: number
  queueSensitive: boolean
}

export type ServiceTimelineItem = WalkTimelineItem | CounterTimelineItem

export interface ServiceEstimate {
  path: ServicePath
  queue: QueueLevel
  start: string
  items: ServiceTimelineItem[]
  route: RouteResult
  walkMinutes: number
  counterMinutes: number
  totalMinutes: number
  stops: number
}

function mergeLegs(legs: RouteResult[]): RouteResult {
  const path: string[] = []
  legs.forEach((leg) => {
    leg.path.forEach((node, index) => {
      if (index === 0 && path.length > 0) return
      path.push(node)
    })
  })
  return {
    found: legs.length > 0 && legs.every((leg) => leg.found),
    source: legs[0]?.source ?? '',
    goal: legs[legs.length - 1]?.goal ?? '',
    path,
    hops: Math.max(0, path.length - 1),
    visited: Array.from(new Set(legs.flatMap((leg) => leg.visited))),
    cost: legs.reduce((total, leg) => total + leg.cost, 0),
    minutes: legs.reduce((total, leg) => total + leg.minutes, 0),
    distanceMeters: legs.reduce((total, leg) => total + leg.distanceMeters, 0),
    steps: legs.flatMap((leg) => leg.steps),
    elapsedMs: legs.reduce((total, leg) => total + leg.elapsedMs, 0),
    accessible: legs.every((leg) => leg.accessible),
    reason: legs.find((leg) => !leg.found)?.reason,
  }
}

export function buildServiceRoute(steps: ServiceStep[], start = 'entrance', options: RouteOptions = {}): RouteResult {
  const legs = steps.map((step, index) => {
    const previous = index === 0 ? start : steps[index - 1].buildingId
    return findShortestPath(previous, step.buildingId, options)
  })
  return mergeLegs(legs)
}

export function resolveServicePath(service: CampusQuery): ServicePath {
  const defined = SERVICE_PATHS[service.id]
  if (defined) return defined
  const building = BUILDING_BY_ID[service.buildingId]
  return {
    serviceId: service.id,
    overview: service.answer,
    requirements: [],
    queueHint: 'Waiting time depends on how many students are ahead of you.',
    steps: [
      {
        title: `Visit ${service.office ?? building?.shortName ?? 'the campus office'}`,
        detail: service.answer,
        buildingId: service.buildingId,
        office: service.office,
        minutes: 7,
        queueSensitive: true,
      },
    ],
  }
}

export function estimateService(
  service: CampusQuery,
  queue: QueueLevel,
  start = 'entrance',
  options: RouteOptions = {},
): ServiceEstimate {
  const path = resolveServicePath(service)
  const multiplier = QUEUE_PRESETS[queue].multiplier
  const items: ServiceTimelineItem[] = []
  const legs: RouteResult[] = []
  let walkMinutes = 0
  let counterMinutes = 0

  path.steps.forEach((step, index) => {
    const previous = index === 0 ? start : path.steps[index - 1].buildingId
    const leg = findShortestPath(previous, step.buildingId, options)
    legs.push(leg)
    const distanceMeters = leg.distanceMeters
    const minutes = leg.minutes
    if (leg.hops > 0) {
      items.push({
        kind: 'walk',
        id: `walk-${index}`,
        title: `Walk to ${BUILDING_BY_ID[step.buildingId]?.shortName ?? step.buildingId}`,
        detail: `${leg.hops} walkway segment${leg.hops === 1 ? '' : 's'} on the least-time route${leg.accessible ? '' : ' (includes steps)'}.`,
        minutes,
        distanceMeters,
        route: leg,
      })
      walkMinutes += minutes
    }
    const adjusted = step.queueSensitive ? Math.max(1, Math.round(step.minutes * multiplier)) : step.minutes
    items.push({
      kind: 'counter',
      id: `counter-${index}`,
      title: step.title,
      detail: step.detail,
      buildingId: step.buildingId,
      office: step.office,
      floor: step.floor,
      minutes: adjusted,
      queueSensitive: Boolean(step.queueSensitive),
    })
    counterMinutes += adjusted
  })

  return {
    path,
    queue,
    start,
    items,
    route: mergeLegs(legs),
    walkMinutes,
    counterMinutes,
    totalMinutes: walkMinutes + counterMinutes,
    stops: path.steps.length,
  }
}
