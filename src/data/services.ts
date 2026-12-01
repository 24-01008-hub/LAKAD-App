import { BUILDING_BY_ID } from './campus'

export interface CampusQuery {
  id: string
  prompt: string
  keywords: string[]
  buildingId: string
  office?: string
  answer: string
}

export const CAMPUS_QUERIES: CampusQuery[] = [
  {
    id: 'enrollment',
    prompt: 'Where do I process my enrollment?',
    keywords: ['enrollment', 'enroll', 'register', 'registration', 'new student', 'subject registration', 'course registration'],
    buildingId: 'student-services',
    office: 'Registrar / Records',
    answer: 'Start at the Registrar / Records desk on the 1st floor of the Student Services Center, then complete advising and college approval before submitting.',
  },
  {
    id: 'student-id',
    prompt: 'Where do I get my student ID?',
    keywords: ['id', 'student id', 'ict', 'id pickup', 'get id', 'id replacement'],
    buildingId: 'fdc',
    office: 'ICT Office',
    answer: 'Get your ID at the ICT Office inside the Fitness Development Center / Gymnasium (Building #11).',
  },
  {
    id: 'released-id',
    prompt: 'Where do I claim or inquire about a released ID?',
    keywords: ['released id', 'id released', 'id ready', 'claim released id', 'id inquiry', 'id status'],
    buildingId: 'fdc',
    office: 'ICT Office',
    answer: 'For a released or ready ID, check with the ICT Office inside the Fitness Development Center / Gymnasium (Building #11).',
  },
  {
    id: 'school-records',
    prompt: 'Where do I get school records or transcripts?',
    keywords: ['records', 'registrar', 'enrollment', 'transcript', 'certificate'],
    buildingId: 'student-services',
    answer: 'Go to the Registrar / Records desk at the Student Services Center (Building #6), 1st floor.',
  },
  {
    id: 'discipline',
    prompt: 'Where do I handle discipline concerns or claim a confiscated ID?',
    keywords: ['discipline', 'disciplinary', 'confiscated', 'confiscated id', 'security', 'claim id', 'id claim'],
    buildingId: 'fdc',
    office: 'Disciplinary Office',
    answer: 'Go to the Disciplinary Office inside the Fitness Development Center / Gymnasium (Building #11) for discipline matters and ID claims from security personnel.',
  },
  {
    id: 'clearance',
    prompt: 'Where do I process my clearance?',
    keywords: ['clearance', 'exit clearance', 'student clearance', 'sign out'],
    buildingId: 'student-services',
    answer: 'The clearance desk is at the Student Services Center (Building #6), 1st floor.',
  },
  {
    id: 'guidance',
    prompt: 'Where can I talk to a guidance counselor?',
    keywords: ['guidance', 'counselor', 'counseling', 'advice', 'academic advice'],
    buildingId: 'student-services',
    answer: 'Guidance and Counseling is on the 2nd floor of the Student Services Center (Building #6).',
  },
  {
    id: 'engineering-dean',
    prompt: 'Where is the Dean of Engineering or the AVR?',
    keywords: ['dean of engineering', 'engineering dean', 'avr', 'audio visual', 'venue', 'engineering office'],
    buildingId: 'aeb',
    answer: 'Head to the Albert Einstein Building (Building #8). The Dean of Engineering is on the 2nd floor and the AVR is on the 1st floor.',
  },
  {
    id: 'fine-arts',
    prompt: 'Where is the College of Fine Arts and Design?',
    keywords: ['fine arts', 'design', 'cafa', 'cfad', 'studio', 'arts'],
    buildingId: 'aeb',
    answer: 'The College of Fine Arts and Design is in the Albert Einstein Building (Building #8), 2nd floor.',
  },
  {
    id: 'research',
    prompt: 'Where do I go for research, thesis, or lab work?',
    keywords: ['research', 'thesis', 'laboratory', 'lab', 'steer', 'science', 'technology', 'environment', 'innovation'],
    buildingId: 'steer-hub',
    answer: 'Go to the STEER HUB (Building #9) for research labs, thesis support, and the Dean of Research.',
  },
  {
    id: 'cet',
    prompt: 'Where are the CET classes and engineering labs?',
    keywords: ['cet', 'engineering technology', 'engineering class', 'lab class'],
    buildingId: 'cet',
    answer: 'CET classes and labs are in the CET Building (Building #4). The CET Dean is on the 2nd floor.',
  },
  {
    id: 'cics',
    prompt: 'Where is the CICS building?',
    keywords: ['cics', 'computing', 'informatics', 'computer science', 'it course', 'programming'],
    buildingId: 'cics',
    answer: 'The College of Informatics and Computing Sciences is in Building #13, with computing labs on the 1st floor.',
  },
  {
    id: 'rgr',
    prompt: 'Where are my general education classes?',
    keywords: ['rgr', 'recto', 'general education', 'ge class', 'classroom', 'lecture'],
    buildingId: 'rgr',
    answer: 'General education classes are in the Ralph G. Recto Building (Building #15).',
  },
  {
    id: 'gym',
    prompt: 'Where is the gym or PE class?',
    keywords: ['gym', 'fitness', 'sports', 'pe', 'physical education', 'workout', 'gymnasium', 'fdc'],
    buildingId: 'fdc',
    answer: 'The Fitness Development Center (Building #11) is the gymnasium. PE classes and the FDC desk are on the ground floor, and it also houses the ICT Office and Disciplinary Office.',
  },
  {
    id: 'event',
    prompt: 'Where do I book a venue or multi-purpose hall?',
    keywords: ['venue', 'event', 'hall', 'program', 'activity', 'assembly'],
    buildingId: 'fdc',
    answer: 'Venue booking and multi-purpose hall requests are handled at the FDC / Gymnasium (Building #11).',
  },
  {
    id: 'pfmo',
    prompt: 'Where is PFMO or the facilities office?',
    keywords: ['pfmo', 'facilities', 'property', 'maintenance', 'repair', 'property management'],
    buildingId: 'rgo',
    answer: 'PFMO is in the PFMO · RGO · ROTC Building (Building #12), 1st floor.',
  },
  {
    id: 'rgo',
    prompt: 'Where do I get signatories or RGO documents?',
    keywords: ['rgo', 'signatory', 'signature', 'resource generation', 'documents'],
    buildingId: 'rgo',
    answer: 'RGO is on the 2nd floor of Building #12, together with PFMO and ROTC.',
  },
  {
    id: 'rotc',
    prompt: 'Where is the ROTC office?',
    keywords: ['rotc', 'military training', 'military science', 'cadet'],
    buildingId: 'rgo',
    answer: 'The ROTC Office is on the 2nd floor of Building #12 (PFMO · RGO · ROTC).',
  },
  {
    id: 'waiting',
    prompt: 'Where can I wait for a class or appointment?',
    keywords: ['wait', 'waiting', 'rest', 'rest area', 'appointment'],
    buildingId: 'waiting-lounge',
    answer: 'The Waiting Lounge is Building #7, just beside the Student Services Center.',
  },
  {
    id: 'student-lounge',
    prompt: 'Where is a student lounge or hangout spot?',
    keywords: ['lounge', 'hangout', 'relax', 'study spot', 'group study', 'student center'],
    buildingId: 'student-lounge',
    answer: 'Use the Student Lounge at Building #10. A second student lounge is at Building #14 near STEER HUB.',
  },
  {
    id: 'second-lounge',
    prompt: 'Where is the student lounge near STEER HUB?',
    keywords: ['second lounge', 'lounge 2', 'near steer', 'study near research'],
    buildingId: 'second-lounge',
    answer: 'The second Student Lounge is Building #14, a short walk from STEER HUB.',
  },
  {
    id: 'entrance',
    prompt: 'Where is the main entrance or guard house?',
    keywords: ['entrance', 'gate', 'guard', 'visitor pass', 'main gate', 'entry'],
    buildingId: 'entrance',
    answer: 'Start at the Pedestrian Entrance (Building #1). The Guard House issues visitor passes.',
  },
]

const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

export function findServiceMatches(query: string): CampusQuery[] {
  const term = normalize(query)
  if (!term) return []
  return CAMPUS_QUERIES.map((service) => {
    let score = 0
    if (term.includes(normalize(service.prompt))) score += 30
    service.keywords.forEach((keyword) => {
      const normalizedKeyword = normalize(keyword)
      if (normalizedKeyword && term.includes(normalizedKeyword)) score += normalizedKeyword.length + 2
    })
    return { service, score }
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((entry) => entry.service)
}

export function getBuildingForQuery(query: CampusQuery) {
  return BUILDING_BY_ID[query.buildingId]
}
