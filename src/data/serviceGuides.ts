import { BUILDING_BY_ID } from './campus'
import { SERVICE_PATHS } from './servicePaths'
import { CAMPUS_QUERIES, type CampusQuery } from './services'

export type EnrollmentStage = 'new' | 'transferee' | 'returning'

export type ServiceCategory =
  | 'Admissions & records'
  | 'IDs & discipline'
  | 'Clearances'
  | 'Academic'
  | 'Facilities & events'
  | 'Student life'

export interface GuideDocument {
  id: string
  label: string
  detail: string
  source: string
  essential?: boolean
}

export interface GuideStep {
  id: string
  title: string
  office: string
  buildingId: string
  floor?: string
  action: string
  minutes: number
  documents: string[]
  tip?: string
  collegeDependent?: boolean
  queueSensitive?: boolean
}

export interface GuidePlan {
  eyebrow: string
  title: string
  summary: string
  outcome: string
  documents: GuideDocument[]
  steps: GuideStep[]
  tips: string[]
  caution?: string
}

export interface EnrollmentStageMeta {
  id: EnrollmentStage
  label: string
  short: string
  subtitle: string
}

export const ENROLLMENT_STAGES: EnrollmentStageMeta[] = [
  { id: 'new', label: 'Incoming freshman', short: 'New student', subtitle: 'First time at BatStateU' },
  { id: 'transferee', label: 'Transferee / shifter', short: 'Transferee', subtitle: 'Coming from another school or program' },
  { id: 'returning', label: 'Returning student', short: 'Returning', subtitle: 'Continuing after a previous term' },
]

export const COLLEGE_OPTIONS = [
  { id: 'cics', label: 'CICS', buildingId: 'cics' },
  { id: 'engineering', label: 'Engineering', buildingId: 'aeb' },
  { id: 'cet', label: 'CET', buildingId: 'cet' },
  { id: 'fine-arts', label: 'Fine Arts', buildingId: 'aeb' },
]

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Admissions & records',
  'IDs & discipline',
  'Clearances',
  'Academic',
  'Facilities & events',
  'Student life',
]

export const SERVICE_CATEGORY_MAP: Record<string, ServiceCategory> = {
  enrollment: 'Admissions & records',
  'school-records': 'Admissions & records',
  'student-id': 'IDs & discipline',
  'released-id': 'IDs & discipline',
  discipline: 'IDs & discipline',
  clearance: 'Clearances',
  guidance: 'Academic',
  'engineering-dean': 'Academic',
  'fine-arts': 'Academic',
  research: 'Academic',
  cet: 'Academic',
  cics: 'Academic',
  rgr: 'Academic',
  rotc: 'Academic',
  gym: 'Facilities & events',
  event: 'Facilities & events',
  pfmo: 'Facilities & events',
  rgo: 'Facilities & events',
  waiting: 'Student life',
  'student-lounge': 'Student life',
  'second-lounge': 'Student life',
  entrance: 'Student life',
}

export const ENROLLMENT_PLANS: Record<EnrollmentStage, GuidePlan> = {
  new: {
    eyebrow: 'Enrollment guide · incoming freshman',
    title: 'From notice of admission to confirmed enrollment',
    summary:
      'Follow the health clearance, document validation, college advising, and final encoding order. Bring printed and digital copies so a missing sheet does not restart your line.',
    outcome: 'Certificate of registration + activated student portal',
    documents: [
      {
        id: 'noa',
        label: 'Notice of Admission (NOA)',
        detail: 'Print the NOA from the college applicant portal or Testing and Admission Office.',
        source: 'College applicant portal / TAO',
        essential: true,
      },
      {
        id: 'form-138',
        label: 'Original Report Card / Form 138',
        detail: 'SHS report card with the signed certification of graduation and strand.',
        source: 'Previous school',
        essential: true,
      },
      {
        id: 'good-moral',
        label: 'Certificate of Good Moral Character',
        detail: 'Request an original copy from your last school before leaving campus.',
        source: 'Previous school',
        essential: true,
      },
      {
        id: 'psa',
        label: 'PSA Birth Certificate',
        detail: 'Bring one original or certified copy; married applicants may also need a marriage certificate.',
        source: 'Philippine Statistics Authority',
        essential: true,
      },
      {
        id: 'medical',
        label: 'Medical and dental clearance',
        detail: 'Accomplished medical/dental form, chest X-ray reading, blood type result, drug test, and laboratory results if required.',
        source: 'Health Services / accredited laboratory',
        essential: true,
      },
      {
        id: 'photos',
        label: 'Two recent 2×2 ID photos',
        detail: 'White background, with a soft copy saved on your phone for the ID office.',
        source: 'Photo studio / personally prepared',
      },
      {
        id: 'admission-permit',
        label: 'Admission Test Permit',
        detail: 'Keep the original permit with your application papers, especially if requested during validation.',
        source: 'College applicant portal / TAO',
      },
      {
        id: 'aap',
        label: 'Alternative admission proof, if applicable',
        detail: 'Indigency, ALS, IP, PWD, or Iskolar ng Bayan certification depending on your admission track.',
        source: 'Barangay, BIR, NCIP, PDAO, or school',
      },
    ],
    steps: [
      {
        id: 'health',
        title: 'Complete health and dental clearance',
        office: 'Health Services',
        buildingId: 'fdc',
        floor: 'FDC / Gymnasium queue area',
        action:
          'Report to the gymnasium queue area with your NOA and appointment. Submit the accomplished medical/dental form, then wait for the examination and stamping.',
        minutes: 25,
        documents: ['noa', 'medical', 'photos'],
        tip: 'Arrive early during enrollment week; the Health Services line usually forms before the registrar opens.',
        queueSensitive: true,
      },
      {
        id: 'registrar',
        title: 'Validate your documents at Registration Services',
        office: 'Registrar / Records',
        buildingId: 'student-services',
        floor: '1st floor',
        action:
          'Submit the original and photocopy set. The staff verifies completeness, prints your registration form, and starts your record in the enrollment system.',
        minutes: 10,
        documents: ['noa', 'form-138', 'good-moral', 'psa', 'medical'],
        tip: 'Keep the photocopies in the same order as the checklist so the counter can check them quickly.',
        queueSensitive: true,
      },
      {
        id: 'college',
        title: 'Get college advising and subject approval',
        office: 'College Dean / Program Chair',
        buildingId: 'aeb',
        floor: '2nd floor',
        action:
          'Bring the registration form to your admitting college. The evaluator checks prerequisites, curriculum, and your proposed subjects before signing.',
        minutes: 12,
        documents: ['noa', 'form-138'],
        tip: 'Choose your college below to make the map route point to the correct building.',
        collegeDependent: true,
        queueSensitive: true,
      },
      {
        id: 'final',
        title: 'Return for final encoding and claim your slip',
        office: 'Registrar / Records',
        buildingId: 'student-services',
        floor: '1st floor',
        action:
          'Submit the signed form. Once the subjects are encoded in the student portal, receive your copy of the certificate of registration.',
        minutes: 8,
        documents: ['noa', 'form-138'],
        tip: 'Check that your name, program, and subject load are correct before leaving the counter.',
        queueSensitive: true,
      },
      {
        id: 'id',
        title: 'Process your student ID',
        office: 'ICT Office',
        buildingId: 'fdc',
        floor: 'Inside FDC / Gymnasium',
        action: 'Submit your photo and student number at the ICT Office, then wait for encoding and printing.',
        minutes: 9,
        documents: ['photos'],
        tip: 'This is optional for enrollment but useful immediately for library, gym, and campus access.',
        queueSensitive: true,
      },
    ],
    tips: [
      'Bring a folder with originals on the left and photocopies on the right.',
      'Save PDF copies of your NOA, Form 138, and medical results offline.',
      'Ask the registrar to confirm your program code before going to the college.',
    ],
    caution: 'Document requirements can change per admission track and academic year. Confirm the current list with Registration Services before your visit.',
  },
  transferee: {
    eyebrow: 'Enrollment guide · transferee / shifter',
    title: 'Get evaluated first, then complete enrollment',
    summary:
      'Transferees and shifters need an approved evaluation before final encoding. Secure the form, have the admitting college evaluate it, clear health requirements, then return to the registrar.',
    outcome: 'Approved evaluation form + confirmed enrollment',
    documents: [
      {
        id: 'application',
        label: 'Application form for shifter / transferee',
        detail: 'Secure from Registration Services or request through the Alangilan registrar email.',
        source: 'Registration Services / registrar.alangilan@g.batstate-u.edu.ph',
        essential: true,
      },
      {
        id: 'credentials',
        label: 'Transfer credentials and Transcript of Records',
        detail: 'Honorable Dismissal or transfer credential plus an original TOR from the previous school.',
        source: 'Previous school',
        essential: true,
      },
      {
        id: 'good-moral',
        label: 'Certificate of Good Moral Character',
        detail: 'Original copy from the last school attended.',
        source: 'Previous school',
        essential: true,
      },
      {
        id: 'grades',
        label: 'Report of Grades / certified Form 137',
        detail: 'Used by the college to check subjects, grades, and possible credit transfers.',
        source: 'Previous school / student portal',
        essential: true,
      },
      {
        id: 'exit-interview',
        label: 'Exit Interview Form',
        detail: 'Required for transferees from another BatStateU campus.',
        source: 'Guidance and Counseling Office',
      },
      {
        id: 'medical',
        label: 'Medical and dental requirements',
        detail: 'Accomplished forms, chest X-ray reading, blood type result, drug test, and laboratory results if required.',
        source: 'Health Services / accredited laboratory',
        essential: true,
      },
      {
        id: 'noa',
        label: 'Notice of Admission, if issued',
        detail: 'Keep the NOA or admission endorsement with your application papers.',
        source: 'Testing and Admission Office / portal',
      },
    ],
    steps: [
      {
        id: 'form',
        title: 'Secure the evaluation form',
        office: 'Registrar / Records',
        buildingId: 'student-services',
        floor: '1st floor',
        action: 'Request the shifter/transferee application and evaluation form, then log your name in the client logbook.',
        minutes: 8,
        documents: ['application', 'credentials', 'good-moral', 'grades'],
        queueSensitive: true,
      },
      {
        id: 'college',
        title: 'Submit records to the admitting college',
        office: 'College Dean / Program Chair',
        buildingId: 'aeb',
        floor: '2nd floor',
        action: 'The college evaluates equivalency, GWA, available slots, and your proposed courses before endorsing the form.',
        minutes: 15,
        documents: ['credentials', 'grades', 'application'],
        tip: 'College evaluation may take longer if your subjects need manual credit evaluation.',
        collegeDependent: true,
        queueSensitive: true,
      },
      {
        id: 'health',
        title: 'Clear health and dental requirements',
        office: 'Health Services',
        buildingId: 'fdc',
        floor: 'FDC / Gymnasium queue area',
        action: 'Submit accomplished forms and laboratory results at the gymnasium Health Services queue.',
        minutes: 20,
        documents: ['medical'],
        queueSensitive: true,
      },
      {
        id: 'approval',
        title: 'Return to registrar for verification and approval',
        office: 'Campus Registrar',
        buildingId: 'student-services',
        floor: '1st floor',
        action: 'Submit the endorsed evaluation form. The registrar verifies the college action, approves it, and updates your profile.',
        minutes: 12,
        documents: ['application', 'credentials', 'noa'],
        queueSensitive: true,
      },
      {
        id: 'id',
        title: 'Process or replace your student ID',
        office: 'ICT Office',
        buildingId: 'fdc',
        floor: 'Inside FDC / Gymnasium',
        action: 'Present your student number and proof of enrollment at the ICT Office for encoding and printing.',
        minutes: 8,
        documents: ['medical'],
        queueSensitive: true,
      },
    ],
    tips: [
      'Start with the evaluation; an incomplete college evaluation delaying enrollment is common.',
      'Ask the college for a copy of the evaluated curriculum for your own reference.',
      'If you came from another BatStateU campus, get the Exit Interview Form first.',
    ],
    caution: 'Processing can take a few working days when the college needs to evaluate subjects manually. Plan to return to the registrar after the college signs the form.',
  },
  returning: {
    eyebrow: 'Enrollment guide · returning student',
    title: 'Validate your record and confirm your load',
    summary:
      'Returning students usually move fastest when the student portal is ready and previous accountabilities are cleared. Secure the evaluation form only if your program or subject load requires it.',
    outcome: 'Validated enrollment for the current term',
    documents: [
      {
        id: 'student-number',
        label: 'Student number and valid ID',
        detail: 'Use your university ID or a government ID when requesting records.',
        source: 'Student portal / personally prepared',
        essential: true,
      },
      {
        id: 'portal',
        label: 'Encoded subjects from the student portal',
        detail: 'Screenshot or print the proposed load before approaching the counter.',
        source: 'Student portal',
        essential: true,
      },
      {
        id: 'evaluation',
        label: 'Approved evaluation form, if required',
        detail: 'Needed for shifters, returnees after a long break, or curriculum changes.',
        source: 'Registrar / Records',
      },
      {
        id: 'grades',
        label: 'Report of Grades',
        detail: 'Bring a copy if asked to validate previous term completion.',
        source: 'Student portal / registrar',
      },
      {
        id: 'receipt',
        label: 'Official receipt or payment proof, if applicable',
        detail: 'Keep receipts for exceeded load, late enrollment, or other authorized fees.',
        source: 'Cashier / official receipt',
      },
      {
        id: 'clearance',
        label: 'Clearance or accountability record, if required',
        detail: 'Settle library, property, or other concerns before final validation if flagged.',
        source: 'Clearance Desk / concerned office',
      },
    ],
    steps: [
      {
        id: 'check',
        title: 'Check your portal and prepare documents',
        office: 'Student Portal',
        buildingId: 'student-services',
        floor: 'Before you leave',
        action: 'Confirm your program, year level, and proposed subjects. Print or screenshot the encoded load.',
        minutes: 5,
        documents: ['student-number', 'portal'],
        tip: 'A complete load avoids being sent back to the college for another signature.',
      },
      {
        id: 'registrar',
        title: 'Validate at Registration Services',
        office: 'Registrar / Records',
        buildingId: 'student-services',
        floor: '1st floor',
        action: 'Present your ID, student number, and encoded subjects. The staff validates your record and prints the registration form.',
        minutes: 8,
        documents: ['student-number', 'portal', 'grades', 'evaluation'],
        queueSensitive: true,
      },
      {
        id: 'college',
        title: 'Secure college approval when needed',
        office: 'College Dean / Program Chair',
        buildingId: 'aeb',
        floor: '2nd floor',
        action: 'If your curriculum changed or you are returning after a break, have the college sign the evaluation form.',
        minutes: 10,
        documents: ['evaluation', 'grades'],
        collegeDependent: true,
        queueSensitive: true,
      },
      {
        id: 'final',
        title: 'Complete encoding and claim your enrollment slip',
        office: 'Registrar / Records',
        buildingId: 'student-services',
        floor: '1st floor',
        action: 'Submit the signed form or validated load, then claim your copy of the registration form.',
        minutes: 7,
        documents: ['receipt', 'clearance'],
        queueSensitive: true,
      },
    ],
    tips: [
      'Clear library and property concerns before enrollment week to avoid a second trip.',
      'Bring the previous semester grades if your load includes a prerequisite subject.',
      'Use the step-free filter if you are carrying documents or have mobility concerns.',
    ],
    caution: 'If your record is inactive or your curriculum changed, follow the transferee evaluation path instead.',
  },
}

export function getEnrollmentPlan(stage: EnrollmentStage): GuidePlan {
  return ENROLLMENT_PLANS[stage]
}

export function getServiceCategory(serviceId: string): ServiceCategory {
  return SERVICE_CATEGORY_MAP[serviceId] ?? 'Student life'
}

export function getRelatedServices(serviceId: string, limit = 4): CampusQuery[] {
  const category = getServiceCategory(serviceId)
  return CAMPUS_QUERIES.filter(
    (service) => service.id !== serviceId && getServiceCategory(service.id) === category,
  ).slice(0, limit)
}

export function getServicePlan(serviceId: string): GuidePlan | null {
  if (serviceId === 'enrollment') return ENROLLMENT_PLANS.new

  const service = CAMPUS_QUERIES.find((item) => item.id === serviceId)
  if (!service) return null

  const path = SERVICE_PATHS[serviceId]
  const documents: GuideDocument[] = (path?.requirements ?? []).map((requirement, index) => ({
    id: `${serviceId}-requirement-${index}`,
    label: requirement,
    detail: 'Prepare this before lining up at the counter.',
    source: 'Bring original and photocopy when applicable',
    essential: index === 0,
  }))
  const steps: GuideStep[] = (path?.steps ?? []).map((step, index) => ({
    id: step.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    title: step.title,
    office: step.office ?? BUILDING_BY_ID[step.buildingId]?.shortName ?? 'Campus office',
    buildingId: step.buildingId,
    floor: step.floor,
    action: step.detail,
    minutes: step.minutes,
    documents: index === 0 ? documents.map((document) => document.id) : [],
    queueSensitive: step.queueSensitive,
  }))

  return {
    eyebrow: `${getServiceCategory(serviceId)} · service guide`,
    title: service.prompt,
    summary: service.answer,
    outcome: `Completed ${service.prompt.toLowerCase().replace('where do i ', '')}`,
    documents,
    steps,
    tips: [
      path?.queueHint ?? 'Waiting time depends on the number of students ahead of you.',
      'Check the live queue level on the Services page before leaving your current location.',
      'Use the map link on each step to see the least-time route on the campus roads.',
    ],
    caution: 'Office assignments and requirements may change. Confirm with the office before your visit.',
  }
}
