import { useState, useRef, useEffect, useLayoutEffect } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  FaCheckCircle,
  FaUserCircle,
  FaStar,
  FaQuoteLeft,
  FaChevronLeft,
  FaChevronRight,
  FaChevronDown,
  FaPause,
  FaPlay,
} from 'react-icons/fa'
import SubTabs from '../components/SubTabs.jsx'
import Carousel from '../components/Carousel.jsx'
import useScrollReveal from '../hooks/useScrollReveal.js'
import { useLang } from '../i18n/useLang.js'

// Testimonial portraits — small, so request a small file.
import yumGurungImg from '../assets/testimonials/yum-gurung.png?w=240'
import dadhiRamPaudelImg from '../assets/testimonials/dadhi-ram-paudel.png?w=240'
import dhanmanGurungImg from '../assets/testimonials/dhanman-gurung.png?w=240'
import lutraBdrBaramImg from '../assets/testimonials/lutra-bdr-baram.png?w=240'
import smritiGhimireImg from '../assets/testimonials/smriti-ghimire.png?w=240'
import hariDevkotaImg from '../assets/testimonials/hari-devkota.png?w=240'
import bindyaRaiImg from '../assets/testimonials/bindya-rai.png?w=240'
import pasangLhamuSherpaImg from '../assets/testimonials/pasang-lhamu-sherpa.png?w=240'

// Curious Minds photos: every image in assets/curious-minds, in file-name
// order — add or remove a photo in that folder to change the gallery.
const cmImages = Object.values(
  import.meta.glob('../assets/curious-minds/*.{jpg,JPG,jpeg,JPEG,png,PNG,webp}', {
    eager: true,
    import: 'default',
  })
)

// Project 28 photos: every image in assets/project-28, in file-name order —
// add or remove a photo in that folder to change the gallery.
const p28Images = Object.values(
  import.meta.glob('../assets/project-28/*.{jpg,JPG,jpeg,JPEG,png,PNG,webp}', {
    eager: true,
    import: 'default',
  })
)

// CECS photos: every image in assets/CECS, in file-name order — add or remove
// a photo in that folder to change the gallery. Empty for now: the photos of
// sponsored children were taken out, and the gallery is hidden until new
// (non-child) photos are added.
const cecsImages = Object.values(
  import.meta.glob('../assets/CECS/*.{jpg,JPG,jpeg,JPEG,png,PNG,webp}', {
    eager: true,
    import: 'default',
  })
)

// Not eager: the ~40 "other activities" photos are only fetched when that
// gallery actually renders, not on every visit.
const otherImageLoaders = import.meta.glob('../assets/others/IMG_*.JPG', {
  import: 'default',
})

function useOtherImages(enabled) {
  const [images, setImages] = useState([])
  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    Promise.all(
      Object.keys(otherImageLoaders)
        .sort()
        .map((key) => otherImageLoaders[key]())
    ).then((urls) => {
      if (!cancelled) setImages(urls)
    })
    return () => {
      cancelled = true
    }
  }, [enabled])
  return images
}

gsap.registerPlugin(ScrollTrigger)

const tabs = [
  { key: 'curious-minds', label: 'Curious Minds', color: 'bg-[#1E5AA8]' },
  { key: 'project-28', label: 'Project 28', color: 'bg-[#e20066]' },
  { key: 'cecs', label: 'CECS', color: 'bg-[#7047A0]' },
]

const details = {
  'curious-minds': {
    bg: 'bg-[#1E5AA8]',
    short: 'CM',
    contactTopic: 'curious-minds',
    ring: 'ring-[#1E5AA8]',
    text: 'text-[#1E5AA8]',
    badge: 'bg-[#1E5AA8]/10 text-[#1E5AA8]',
    tint: 'bg-[#1E5AA8]/[0.07]',
    borderColors: ['#1E5AA8', '#9dc0e8', '#14417a'],
    images: cmImages,
    tagline: 'Curiosity fuels education – education opens worlds',
    introParagraphs: [
      'Curiosity is the driving force behind sustainable learning. That is where the Curious Minds initiative comes in: In partnership with local schools, we create inspiring learning environments for children in remote regions of Nepal and strengthen their prospects through quality education.',
      'Playful learning increases motivation and fosters lasting understanding. Yet in many Nepalese schools, teaching still relies heavily on rote memorization, often limiting long-term learning outcomes. Through Curious Minds, teachers gain practical experience in effective and engaging teaching methods, with and without modern media.',
      "Education is a fundamental children's right and a key driver of personal and social development. Through Curious Minds, we empower children to reach their full potential and become confident lifelong learners.",
    ],
    sections: [
      {
        title: 'Who is it for?',
        type: 'text',
        paragraphs: [
          'Curious Minds supports schools in remote and underserved regions of Nepal that face educational challenges and are committed to raising learning outcomes.',
          'We specifically seek to work with schools whose head teachers, School Management Committees (SMCs), and teaching staff are curious, motivated, and willing to actively engage in improving the learning environment. Lasting impact requires more than resources alone. It depends on people who are prepared to invest their time, energy, and commitment in positive change.',
        ],
      },
      {
        title: 'How does Curious Minds work?',
        type: 'steps',
        steps: [
          {
            title: 'Assessment & Commitment',
            paragraphs: [
              'We begin by getting to know the school, its challenges, and its aspirations. Together with school leadership, teachers, and School Management Committees (SMCs), we assess the learning environment, educational needs, and existing resources.',
              'At the same time, we look for one essential ingredient: commitment. Curious Minds works with schools that are motivated to invest time, energy, and personal engagement in improving learning opportunities for their students.',
            ],
          },
          {
            title: 'Learning, Technology & Teacher Development',
            paragraphs: [
              "Depending on the school's needs, we establish or strengthen digital learning environments, including ICT facilities, e-learning resources, and the Looma® Education platform. Existing equipment is repaired and reused whenever possible.",
              'Teachers receive practical training in learner-centered teaching approaches, educational technology, and effective classroom methods that foster curiosity, participation, and long-term understanding. Selected teachers are additionally trained to maintain and further develop the learning environment independently.',
            ],
          },
          {
            title: 'Sustainability & Continuous Improvement',
            paragraphs: [
              'Sustainable change takes time. Several months after implementation, we return to provide refresher trainings, answer questions, and review progress together with the school.',
              'Through ongoing exchange, coaching, and technical support where needed, we help schools strengthen their capacity to continuously improve teaching and learning. Our goal is to empower schools to become increasingly independent while maintaining a culture of curiosity and lifelong learning.',
            ],
          },
        ],
      },
      {
        title: 'What is expected from participating schools?',
        type: 'expectations',
        intro:
          'Curious Minds is a long-term partnership. Lasting improvements in teaching and learning can only be achieved when schools, teachers, communities, and project partners work together towards a common goal. For this reason, participating schools are expected to actively contribute to the success and sustainability of the initiative.',
        items: [
          {
            heading: 'Invest time in teacher development.',
            description:
              'All teachers should participate in the three-day training programme. Whenever possible, at least one training day should take place on a weekend to minimize disruption to regular classes.',
          },
          {
            heading: 'Plan for long-term sustainability.',
            description:
              "Participating schools commit to allocating an annual budget for maintenance, repairs, replacement parts, and the ongoing operation of the learning environment. The agreed contribution is documented in a Memorandum of Understanding (MoU) and demonstrates the school's commitment to sustaining the improvements beyond the initial project period.",
          },
          {
            heading: 'Build local ownership and knowledge transfer.',
            description:
              'Trained teachers are expected to share their knowledge with colleagues and successors. When staff changes occur, schools should ensure that essential skills and knowledge remain within the institution.',
          },
          {
            heading: 'Commit time for maintenance and follow-up.',
            description:
              'Selected teachers should be available for maintenance training, refresher sessions, and regular updating of learning materials and educational technology. Schools are also expected to maintain the learning environment, monitor its condition, and address minor issues before they become major problems.',
          },
          {
            heading: 'Engage parents and the wider community.',
            description:
              'School leadership, teachers, and School Management Committees (SMCs) are expected to support communication with parents and community members. Building understanding and support for modern, learner-centered teaching approaches is essential for long-term success.',
          },
          {
            heading: 'Monitor progress and share feedback.',
            description:
              'Schools participate in assessments, reviews, and follow-up activities that help measure learning progress and identify opportunities for further improvement. They are also encouraged to share relevant educational data and experiences that contribute to continuous learning and project improvement.',
          },
          {
            heading: 'Become ambassadors for quality education.',
            description:
              'We encourage schools to share their experiences, successful practices, and lessons learned with neighboring schools and communities, helping to inspire positive change beyond their own classrooms.',
          },
        ],
        closing:
          'Together, these commitments help ensure that improvements in teaching and learning continue long after the initial project activities have been completed.',
      },
    ],
    cta: {
      heading: 'Interested in improving education in your school and community?',
      body: 'Would you like to create more engaging learning opportunities for your students and strengthen educational outcomes in your school? If your school is motivated to invest in lasting improvements and innovative teaching approaches, we would be happy to explore how Curious Minds could support your journey.',
    },
    testimonials: [
      {
        tag: 'DIGITAL LEARNING',
        quote:
          'Since our school joined Curious Minds, our students learn with computers for the first time — they are so much more engaged than before.',
        name: 'Yum Gurung',
        role: 'Teacher',
        detail: 'Suryadevi Basic School, Gorkha, Yarsa',
        photo: yumGurungImg,
      },
      {
        tag: 'MODERN TEACHING',
        quote:
          'Seeing our students learn visually and practically instead of just memorizing textbooks is the biggest change we have witnessed in our school.',
        name: 'Dadhi Ram Paudel',
        role: 'Principal',
        detail: 'Panchakanya Secondary School, Jirauna, Chitwan',
        photo: dadhiRamPaudelImg,
      },
      {
        tag: 'RURAL SCHOOLS',
        quote:
          'Our rural school has long struggled with a lack of qualified human resources. However, this training and these devices have been a tremendous help, bridging gaps in learning and enhancing our educational experience.',
        name: 'Dhanman Gurung',
        role: 'Head Teacher',
        detail: 'Shree Manjushree Secondary School, Dharche RM, Kasigaun, Gorkha',
        photo: dhanmanGurungImg,
      },
      {
        tag: 'SAVING TIME & MONEY',
        quote:
          'The training sessions and devices have helped us save both time and money while achieving remarkable learning outcomes.',
        name: 'Lutra Bdr Baram',
        role: 'SMC Chairman',
        detail: 'Shree Nilkantha Basic School, Aarugha RM, Ghungu, Thumi',
        photo: lutraBdrBaramImg,
      },
    ],
  },
 'project-28': {
    bg: 'bg-[#e20066]',
    short: 'P28',
    contactTopic: 'project-28',
    ring: 'ring-[#e20066]',
    text: 'text-[#e20066]',
    badge: 'bg-[#e20066]/10 text-[#e20066]',
    tint: 'bg-[#e20066]/[0.04]',
    borderColors: ['#e20066', '#f7a8ce', '#a8004c'],
    images: p28Images,
    tagline: 'Menstrual dignity starts with knowledge and confidence',
    introParagraphs: [
      'Despite being a natural part of life, menstruation is still surrounded by myths, stigma, and misinformation in many communities. Limited access to reliable information can affect health, school attendance, confidence, and participation in everyday life.',
      'Project 28 helps girls, women, boys, and communities gain accurate knowledge, build confidence, and promote respectful dialogue about menstruation. Through interactive workshops in schools and communities across Nepal, participants learn about menstruation and the menstrual cycle in a safe and supportive environment. We encourage questions, address common misconceptions, and foster open conversations without shame. By engaging schoolboys, introducing sustainable menstrual products, supporting informed choices, and maintaining ongoing exchange with schools and communities, we aim to contribute to a more open, informed, and respectful approach to menstruation in everyday life.',
      'Every girl and woman deserves to understand her body and experience her menstrual cycle with dignity and confidence. Project 28 offers interactive workshops in schools and communities across Nepal, sharing biological knowledge about menstruation and the menstrual cycle and creating a safe space for questions and open conversations without shame. We also engage schoolboys to foster understanding and respect. By introducing sustainable menstrual products, supporting informed choices, and staying connected with schools and communities beyond the workshops, we aim to contribute to a more open and respectful approach to menstruation in everyday life.',
    ],
    sections: [
      {
        title: 'Who is it for?',
        type: 'text',
        paragraphs: [
          'We offer workshops for schoolgirls, schoolboys, and women in communities. Our workshops are adapted to the age and needs of the participants.',
        ],
      },
      {
        title: 'What happens in a workshop?',
        type: 'text',
        paragraphs: [
          'We share biological knowledge about menstruation and the menstrual cycle, encourage questions, and create a safe space for open conversations without shame. We also introduce menstrual products, including sustainable options such as menstrual cups.',
        ],
      },
      {
        title: 'How does it work?',
        type: 'text',
        paragraphs: [
          'Our interactive workshops usually last 2–3 hours. In schools, groups are limited to 30 participants. For community workshops, group sizes are agreed upon individually.',
          'We ask our local partners to provide a suitable room, preferably with enough space to sit together in a circle.',
        ],
      },
      {
        title: 'What happens afterwards?',
        type: 'text',
        paragraphs: [
          'We aim to stay connected with schools and communities beyond the first workshop. Follow-up visits and further opportunities for questions and exchange are planned together with our local partners.',
          'Our engagement does not end with the workshop. Together with participating schools and communities, we explore opportunities for follow-up activities, ongoing exchange, and additional support where needed. Our goal is to contribute to lasting awareness and open dialogue about menstrual health.',
        ],
      },
    ],
    cta: {
      heading: 'Interested in promoting menstrual health and dignity in your community?',
      subheading: 'Interested in working with us?',
      paragraphs: [
        'Would you like to bring Project 28 to your school or community? Get in touch with us! We would be happy to discuss the possibilities together.',
      ],
    },
    testimonials: [
      {
        tag: 'MENSTRUAL HEALTH',
        quote:
          'The workshop helped us understand that menstruation is a natural process – nothing to hide or feel ashamed of. We also need to educate our children so that they can better understand menstruation.',
        name: 'Bindya Rai',
        role: 'Teacher',
        detail: 'Mahendra Jyoti Secondary School, Chaurikharka, Khumbu',
        photo: bindyaRaiImg,
      },
      {
        tag: 'BREAKING TABOOS',
        quote:
          'In our Sherpa community, when someone gets their period, we use the word "Mechha Gya" which literally means something dirty has come out. Even in Nepali, we use the word "Nachhune bhayo" which carries a similar meaning. It shows how menstruation has traditionally been viewed in our community. Many women still believe that menstruation is something dirty or impure.',
        name: 'Pasang Lhamu Sherpa',
        role: 'Chairperson',
        detail: 'Lukla Women’s Association and Pasang Lhamu Rural Municipality Women’s Association',
        photo: pasangLhamuSherpaImg,
      },
      {
        tag: 'MENSTRUAL CUPS',
        quote:
          'Small menstrual cup, big impact – on our health, sanitation, wallet and the environment. Embrace the beginning of using cups!',
        name: 'Smriti Ghimire',
        role: 'Artist',
        detail: 'Xavier International College Kathmandu',
        photo: smritiGhimireImg,
      },
      {
        tag: 'MEN AS ALLIES',
        quote:
          'Half of the population of the world bleeds, so the males shouldn’t be blind.',
        name: 'Mr. Hari Devkota',
        role: 'Founder Principal',
        detail: 'United Scholars Academy, Kathmandu',
        photo: hariDevkotaImg,
      },
    ],
  },
  cecs: {
    bg: 'bg-[#7047A0]',
    short: 'CECS',
    contactTopic: 'cecs',
    ring: 'ring-[#7047A0]',
    text: 'text-[#7047A0]',
    badge: 'bg-[#7047A0]/10 text-[#7047A0]',
    tint: 'bg-[#7047A0]/[0.1]',
    borderColors: ['#7047A0', '#c9b3e3', '#4f3175'],
    images: cecsImages,
    subtitle: 'Child Education and Community Support',
    tagline: 'Every child deserves the chance to build a brighter future',
    introParagraphs: [
      'Our child sponsorship program provides support for vulnerable children and young people, as well as their families and communities, in remote regions of Nepal. By improving access to education and addressing challenges such as poverty, child labor, and early marriage, CECS helps create new perspectives and lasting opportunities. Through a combination of educational support, family assistance, and community development, the program promotes self-reliance and sustainable positive change for future generations.',
    ],
    sections: [
      {
        title: 'Who is it for?',
        type: 'text',
        paragraphs: [
          'CECS supports children and young people who face significant social or economic disadvantages that limit their educational opportunities. This may include children living in poverty, children who have lost one or both parents, or children whose families are unable to meet the costs associated with regular school attendance. Beyond supporting individual children, CECS also seeks to strengthen families and communities, helping to create an environment in which children can thrive and pursue their education.',
        ],
      },
      {
        title: 'What does CECS support?',
        type: 'list',
        intro:
          'The program addresses barriers that can prevent children from accessing or completing their education. Support may include:',
        items: [
          'School uniforms and clothing',
          'School supplies and educational materials',
          'School-related fees where required',
          'Nutritional support',
          'Educational guidance and mentoring',
          "Family and community development initiatives that strengthen the child's environment",
        ],
      },
      {
        title: 'What are the goals?',
        type: 'goals',
        groups: [
          {
            heading: 'Short-term goals',
            items: [
              'Prevent child labour',
              'Reduce the risk of early marriage',
              'Enable continuous access to education',
            ],
          },
          {
            heading: 'Long-term goals',
            items: [
              'Create opportunities through education',
              'Improve living conditions sustainably',
              'Strengthen families and communities',
              'Empower children to build independent futures',
            ],
          },
        ],
      },
      {
        title: 'How does CECS work?',
        type: 'steps',
        intro:
          'CECS follows a holistic approach that places the child at the center while considering the needs of the wider family and community.',
        steps: [
          {
            title: 'Identification & Assessment',
            paragraphs: [
              'Children and families are identified together with community stakeholders and assessed according to social and economic needs.',
            ],
          },
          {
            title: 'Individual Support',
            paragraphs: [
              'Educational and social support measures are developed and implemented based on the individual circumstances of each child.',
            ],
          },
          {
            title: 'Monitoring & Mentoring',
            paragraphs: [
              'Progress is reviewed regularly through ongoing exchange with families, schools, caregivers, and local partners.',
            ],
          },
          {
            title: 'Long-Term Development',
            paragraphs: [
              'The program seeks sustainable improvements that continue beyond the duration of direct support by strengthening families, educational opportunities, and community structures.',
            ],
          },
        ],
      },
    ],
    cta: {
      heading: 'Questions about CECS?',
      paragraphs: [
        'CECS currently operates in selected communities of Dharche Rural Municipality. We work closely with schools, local authorities, community representatives, and families to identify children most in need of support.',
        'As sponsorship places become available, new beneficiaries may be considered based on local needs assessments and established selection criteria. Currently, all available sponsorship places are allocated, and there is no waiting list or application process.',
      ],
    },
    // "What people say" is hidden for CECS for now: these are sample quotes
    // with placeholder names. Uncomment once real quotes from local leaders
    // are in, as done for Curious Minds and Project 28.
    /* testimonials: [
      {
        tag: 'COMMUNITY PARTNERSHIP',
        quote:
          'CECS works hand in hand with our community. Families, schools and local leaders now plan together for every child’s education.',
        name: 'Pasang Lama',
        role: 'Ward Chairperson',
        detail: 'Manaslu Region',
      },
      {
        tag: 'SCHOOL & COMMUNITY',
        quote:
          'As a school management committee, we see children attending more regularly and parents taking an active part in school life.',
        name: 'Karma Gurung',
        role: 'SMC Chairperson',
        detail: 'Partner School, Manaslu Region',
      },
      {
        tag: 'QUALITY LEARNING',
        quote:
          'With steady support for our students, our classrooms are fuller and our teachers can focus on quality learning.',
        name: 'Tsering Dolma',
        role: 'Head Teacher',
        detail: 'Partner School, Manaslu Region',
      },
    ], */
  },
}

const otherActivities = [
  'School Partnership in Hulchuk with German POS Service Group',
  'Healthy Schools sensibilization, awareness and sustainable structure building',
  'Organization of ECD specific teacher education and provisioning of ECD materials',
]

function FlagshipPrograms() {
  const { t } = useLang()
  const sectionRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.flagship-animate', {
        opacity: 0,
        y: 40,
        duration: 0.8,
        ease: 'power2.out',
        stagger: 0.15,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <div ref={sectionRef} className="bg-white px-6 py-10 sm:py-14 text-gray-700">
      <div className="mx-auto max-w-3xl space-y-3">
        <h2 className="flagship-animate text-xl sm:text-2xl font-medium text-gray-800">
          {t('Flagship Programs')}
        </h2>
        <p className="flagship-animate text-sm sm:text-base leading-relaxed">
          {t(
            'Our flagship programs represent our main long-term investments in education, health and community development. They address some of the most important challenges facing children, youth, women and communities in Nepal and are designed to create sustainable, measurable and scalable impact over many years. Together, they form the core of our work and receive continuous attention, development and long-term support. While each program has its own focus, they often contribute to education, health and community development at the same time.'
          )}
        </p>
      </div>
    </div>
  )
}

function CheckList({ items, detail, className = '' }) {
  const { t } = useLang()
  return (
    <ul data-tick-list className={`space-y-2.5 text-sm sm:text-base leading-relaxed ${className}`}>
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5">
          <FaCheckCircle className={`mt-1 shrink-0 ${detail.text}`} size={14} aria-hidden="true" />
          <span>{t(item)}</span>
        </li>
      ))}
    </ul>
  )
}

function ProjectSections({ detail }) {
  const ref = useScrollReveal('.reveal')
  const { t } = useLang()
  // Scroll-driven effects: the steps timeline fills and lights up, and
  // checklist items tick in one after another.
  useEffect(() => {
    if (!ref.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      // Timeline: each connector fills with the project colour as you scroll
      // past it, and each step's number lights up when it's reached.
      gsap.utils.toArray('.step-fill').forEach((fill) => {
        gsap.fromTo(
          fill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: fill.parentElement, start: 'top 70%', end: 'bottom 70%', scrub: true },
          }
        )
      })
      gsap.utils.toArray('.step-dot').forEach((dot) => {
        ScrollTrigger.create({ trigger: dot, start: 'top 72%', toggleClass: 'is-active' })
      })
      // The "What is expected…" list (Curious Minds): each item rises
      // and fades in, one after the other, as it scrolls into view —
      // not all at once with the section, so the reveal is actually seen.
      const gridBoxes = gsap.utils.toArray('[data-reveal-grid] > *')
      if (gridBoxes.length) {
        gsap.set(gridBoxes, { opacity: 0, y: 32, scale: 0.97 })
        ScrollTrigger.batch(gridBoxes, {
          start: 'top 88%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.7,
              ease: 'power3.out',
              stagger: 0.15,
            }),
        })
      }
      // Checklists: items tick in one after another.
      gsap.utils.toArray('[data-tick-list]').forEach((list) => {
        gsap.from(list.children, {
          opacity: 0,
          x: -12,
          duration: 0.45,
          ease: 'power2.out',
          stagger: 0.12,
          scrollTrigger: { trigger: list, start: 'top 85%' },
        })
      })
    }, ref)
    return () => ctx.revert()
  }, [ref])

  const para = 'text-sm sm:text-base leading-relaxed'

  return (
    // Editorial layout, no boxes: each section is a numbered chapter divided
    // by a thin rule. On wide screens the number and title sit in a left
    // column that stays in view while the section's text scrolls past.
    <div ref={ref} className="bg-white px-6 py-12 sm:py-16 text-gray-700">
      <div className="mx-auto max-w-5xl divide-y divide-gray-200">
        {detail.sections.map((section, sIdx) => (
          <section
            key={section.title}
            className="reveal grid gap-5 py-10 first:pt-0 last:pb-0 sm:py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-12"
          >
            <div className="md:sticky md:top-[calc(var(--nav-h)+5rem)] md:self-start">
              <span
                className={`block text-4xl sm:text-5xl font-light tabular-nums leading-none ${detail.text}`}
                aria-hidden="true"
              >
                {String(sIdx + 1).padStart(2, '0')}
              </span>
              <h2 className="mt-3 text-xl sm:text-2xl font-semibold leading-snug text-gray-900">
                {t(section.title)}
              </h2>
            </div>

            <div className="min-w-0">
              {section.type === 'text' && (
                <div className="space-y-4">
                  {section.paragraphs.map((p, i) => (
                    // The opening paragraph reads as a lead, a touch larger.
                    <p
                      key={i}
                      className={i === 0 ? 'text-base sm:text-lg leading-relaxed text-gray-800' : para}
                    >
                      {t(p)}
                    </p>
                  ))}
                </div>
              )}

              {section.type === 'list' && (
                <div className="space-y-5">
                  {section.intro && (
                    <p className="text-base sm:text-lg leading-relaxed text-gray-800">
                      {t(section.intro)}
                    </p>
                  )}
                  <CheckList items={section.items} detail={detail} />
                </div>
              )}

              {section.type === 'steps' && section.intro && (
                <p className="mb-8 text-base sm:text-lg leading-relaxed text-gray-800">
                  {t(section.intro)}
                </p>
              )}

              {section.type === 'steps' &&
                section.steps.map((step, i) => (
                  <div key={step.title} className="flex gap-5 sm:gap-6">
                    {/* Number + connector line down to the next step: a timeline. */}
                    <div className="flex flex-col items-center">
                      <div
                        className="step-dot flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full text-lg sm:text-xl font-semibold"
                        style={{ '--step-color': detail.borderColors[0] }}
                      >
                        {i + 1}
                      </div>
                      {i < section.steps.length - 1 && (
                        <div
                          className="relative my-2 w-0.5 flex-1 overflow-hidden rounded-full bg-gray-200"
                          aria-hidden="true"
                        >
                          <div
                            className="step-fill absolute inset-0 origin-top"
                            style={{ background: detail.borderColors[0] }}
                          />
                        </div>
                      )}
                    </div>
                    <div className={`pt-1 space-y-2 ${i < section.steps.length - 1 ? 'pb-8' : ''}`}>
                      <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                        {t(step.title)}
                      </h3>
                      {step.paragraphs.map((p, idx) => (
                        <p key={idx} className={para}>
                          {t(p)}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}

              {section.type === 'expectations' && (
                <div className="space-y-6">
                  <p className="text-base sm:text-lg leading-relaxed text-gray-800">
                    {t(section.intro)}
                  </p>
                  {/* A plain list split by hairlines rather than a grid of boxes. */}
                  <ol data-reveal-grid className="divide-y divide-gray-100">
                    {section.items.map((item, i) => (
                      <li key={item.heading} className="flex gap-4 py-5 first:pt-0">
                        <span
                          className={`w-6 shrink-0 pt-0.5 text-sm font-semibold tabular-nums ${detail.text}`}
                          aria-hidden="true"
                        >
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <h3 className="text-sm sm:text-base font-semibold text-gray-900">
                            {t(item.heading)}
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed">{t(item.description)}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                  {section.closing && (
                    <p
                      className="border-l-2 pl-4 text-sm sm:text-base italic leading-relaxed text-gray-800"
                      style={{ borderColor: detail.borderColors[0] }}
                    >
                      {t(section.closing)}
                    </p>
                  )}
                </div>
              )}

              {section.type === 'goals' && (
                <div className="grid gap-8 sm:grid-cols-2">
                  {section.groups.map((group) => (
                    <div key={group.heading}>
                      <h3 className={`text-xs sm:text-sm font-semibold uppercase tracking-wider ${detail.text}`}>
                        {t(group.heading)}
                      </h3>
                      <CheckList items={group.items} detail={detail} className="mt-3" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

function ProjectCallToAction({ detail }) {
  const ref = useScrollReveal('.reveal')
  const { t } = useLang()
  const navigate = useNavigate()

  const handleGetInTouch = () => {
    navigate(`/contact?topic=${detail.contactTopic}`)
  }

  return (
    <div ref={ref} className={`px-6 py-10 sm:py-14 text-white ${detail.bg}`}>
      <div className="reveal mx-auto max-w-3xl space-y-4 text-center">
        {detail.cta?.heading && (
          <h2 className="text-xl sm:text-2xl font-semibold">{t(detail.cta.heading)}</h2>
        )}
        {detail.cta?.subheading && (
          <p className="text-base sm:text-lg font-medium">{t(detail.cta.subheading)}</p>
        )}
        {/* Projects give either a single `body` or a list of `paragraphs`. */}
        {[detail.cta?.body, ...(detail.cta?.paragraphs || [])].filter(Boolean).map((p) => (
          <p key={p} className="text-sm sm:text-base leading-relaxed text-white/90">
            {t(p)}
          </p>
        ))}
        <div className="pt-2">
          <button
            type="button"
            onClick={handleGetInTouch}
            className="inline-flex items-center justify-center rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-gray-900 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {t('Get in Touch')}
          </button>
        </div>
      </div>
    </div>
  )
}

// Minimal testimonial: stars and category on top, a small quote mark in the
// project colour, the words, then the person. No decorative borders.
function TestimonialCard({ t: item, detail }) {
  const { t } = useLang()
  const accent = detail.borderColors?.[0] || '#6b7280'
  return (
    <figure className="flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-6 sm:p-7 transition-shadow duration-300 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-0.5" style={{ color: accent }} aria-hidden="true">
          {Array.from({ length: 5 }).map((_, s) => (
            <FaStar key={s} size={13} />
          ))}
        </div>
        {item.tag && (
          <span
            className="rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide"
            style={{ color: accent, backgroundColor: `${accent}14` }}
          >
            {t(item.tag)}
          </span>
        )}
      </div>
      <FaQuoteLeft className="mt-3" size={18} style={{ color: accent }} aria-hidden="true" />
      <blockquote className="mt-2.5 flex-1 text-[15px] leading-relaxed text-gray-700 sm:text-base">
        {t(item.quote)}
      </blockquote>
      <figcaption className="mt-4 flex items-center gap-3.5 border-t border-gray-100 pt-4">
        <span className="relative shrink-0">
          {item.photo ? (
            <img
              src={item.photo}
              alt={item.name}
              width="56"
              height="56"
              loading="lazy"
              className="h-14 w-14 rounded-full object-cover"
            />
          ) : (
            <FaUserCircle className="text-gray-300" size={56} aria-hidden="true" />
          )}
          {/* Verified tick in the project colour. */}
          <FaCheckCircle
            className="absolute -bottom-0.5 -right-0.5 rounded-full bg-white"
            style={{ color: accent }}
            size={17}
            aria-hidden="true"
          />
        </span>
        <div className="min-w-0">
          <div className="text-sm font-semibold text-gray-900">{item.name}</div>
          <div className="text-xs text-gray-500">
            {t(item.role)}
            {item.detail && <> · {t(item.detail)}</>}
          </div>
        </div>
      </figcaption>
    </figure>
  )
}

const AUTOPLAY_MS = 7000
const FADE_MS = 1100
const STAGGER_MS = 180 // second card follows the first by this much
const EASE = 'cubic-bezier(0.4, 0, 0.2, 1)'

function useItemsPerView() {
  const [n, setN] = useState(1)
  useEffect(() => {
    const read = () => {
      const w = window.innerWidth
      setN(w >= 768 ? 2 : 1)
    }
    read()
    window.addEventListener('resize', read)
    return () => window.removeEventListener('resize', read)
  }, [])
  return n
}

function Testimonials({ detail }) {
  const ref = useScrollReveal('.reveal')
  const { t } = useLang()
  const items = detail.testimonials
  const perView = useItemsPerView()
  // Whole pages of cards (2 side by side on wider screens, 1 on phones).
  const pages = Math.max(1, Math.ceil(items.length / perView))
  const [rawPage, setRawPage] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [hovering, setHovering] = useState(false)

  const page = Math.min(rawPage, pages - 1)
  const setPage = setRawPage

  // Every page is rendered, stacked in the same grid cell. The box takes the
  // height of the tallest page, so nothing jumps when pages change, and the
  // outgoing and incoming cards cross-fade at the same time.
  const pageItems = Array.from({ length: pages }, (_, i) =>
    items.slice(i * perView, i * perView + perView),
  )

  useEffect(() => {
    if (!playing || hovering || pages <= 1) return
    const id = setInterval(() => setRawPage((p) => (p + 1) % pages), AUTOPLAY_MS)
    return () => clearInterval(id)
  }, [playing, hovering, pages])

  const goPrev = () => setPage((p) => (p - 1 + pages) % pages)
  const goNext = () => setPage((p) => (p + 1) % pages)

  return (
    <div ref={ref} className="px-6 py-10 sm:py-14 text-gray-700">
      <div className="mx-auto max-w-6xl">
        <h2 className="reveal text-center text-xl sm:text-2xl font-semibold text-gray-800">
          {t('What People Say')}
        </h2>

        <div
          className="reveal mt-4 -my-4 overflow-hidden py-12"
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
        >
          <div className="grid">
            {pageItems.map((group, pi) => {
              const active = pi === page
              return (
                <div
                  key={pi}
                  className={`grid gap-6 [grid-area:1/1] ${active ? '' : 'pointer-events-none'}`}
                  style={{ gridTemplateColumns: `repeat(${perView}, minmax(0, 1fr))` }}
                  aria-hidden={active ? undefined : 'true'}
                  inert={active ? undefined : true}
                >
                  {group.map((item, i) => (
                    <div
                      key={item.name}
                      className="transition-[opacity,transform] motion-reduce:transition-none motion-reduce:transform-none"
                      style={{
                        opacity: active ? 1 : 0,
                        transform: active ? 'translateY(0)' : 'translateY(8px)',
                        transitionDuration: `${FADE_MS}ms`,
                        transitionTimingFunction: EASE,
                        // Incoming cards follow one another; outgoing ones
                        // leave together.
                        transitionDelay: active ? `${i * STAGGER_MS}ms` : '0ms',
                      }}
                    >
                      <TestimonialCard t={item} detail={detail} />
                    </div>
                  ))}
                </div>
              )
            })}
          </div>
        </div>

        {pages > 1 && (
          <div className="reveal mt-6 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setPlaying((v) => !v)}
              className="flex items-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-600 transition-colors hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-800"
              aria-label={playing ? 'Pause autoplay' : 'Resume autoplay'}
            >
              {playing ? <FaPause size={10} /> : <FaPlay size={10} />}
              {playing ? t('Pause Autoplay') : t('Resume Autoplay')}
            </button>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                {Array.from({ length: pages }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPage(i)}
                    aria-label={`Go to slide ${i + 1}`}
                    aria-current={i === page ? 'true' : undefined}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      i === page
                        ? `w-6 ${detail.bg || 'bg-amber-500'}`
                        : 'w-2 bg-gray-300 hover:bg-gray-400'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous testimonial"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 text-gray-600 transition-colors hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-800"
              >
                <FaChevronLeft size={13} />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next testimonial"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 text-gray-600 transition-colors hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-800"
              >
                <FaChevronRight size={13} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function OtherActivities({ withList }) {
  const ref = useScrollReveal('.reveal')
  const { t } = useLang()

  return (
    <div ref={ref} className="bg-white px-6 py-10 sm:py-14 text-gray-700">
      <div className="mx-auto max-w-3xl space-y-3">
        <h2 className="reveal text-xl sm:text-2xl font-medium text-gray-800">
          {t('Other Activities')}
        </h2>
        <p className="reveal text-sm sm:text-base leading-relaxed">
          {t(
            "Not every important challenge requires a large program. Alongside our flagship programs, we support a variety of other initiatives, trainings, emergency responses and community-driven activities. These activities allow us to respond to local needs, pilot new ideas, strengthen partnerships and address practical challenges identified by schools, communities and local stakeholders. All of today's flagship programs originally started as small activities responding to a specific local need."
          )}
        </p>
        {withList && (
          <ul className="reveal list-disc space-y-1 pl-5 text-sm sm:text-base">
            {otherActivities.map((item) => (
              <li key={item}>{t(item)}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function Projects() {
  const { t } = useLang()
  const [active, setActive] = useState(tabs[0].key)
  const [expanded, setExpanded] = useState(false)
  const wasExpanded = useRef(false)
  const detailRef = useRef(null)
  const introRef = useRef(null)
  const moreRef = useRef(null)
  const moreInnerRef = useRef(null)
  const learnMoreRef = useRef(null)
  const introHeightBeforeOpen = useRef(0)
  const learnMoreHeight = useRef(0)
  const showLessRowRef = useRef(null)
  const collapsing = useRef(false)
  const [floatVisible, setFloatVisible] = useState(false)
  const picRowRef = useRef(null)
  // Other Activities photos are hidden for now (see the commented-out
  // carousels below). Set back to true when they return.
  const otherImages = useOtherImages(false)

  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // The expanded content is several screens tall. Sliding its full height would
  // spend most of the animation off-screen, so open/close only animate the part
  // that is actually on screen; the rest appears/disappears out of view.
  const visibleHeight = (el) =>
    Math.min(el.scrollHeight, Math.max(0, window.innerHeight - el.getBoundingClientRect().top))

  // Accordion: Learn More (under the intro) slides the full intro and the extra
  // sections open while the button folds away; Show Less (at the bottom of them)
  // fades them out, returns to the intro, then slides everything closed.
  const expand = () => {
    introHeightBeforeOpen.current = introRef.current ? introRef.current.offsetHeight : 0
    learnMoreHeight.current = learnMoreRef.current ? learnMoreRef.current.offsetHeight : 0
    setExpanded(true)
  }

  // Floating Show Less: only while the expanded content fills the screen —
  // hidden near the intro (top) and once the in-page Show Less is in view.
  useEffect(() => {
    if (!expanded) {
      setFloatVisible(false)
      return
    }
    let frame = 0
    const update = () => {
      frame = 0
      const more = moreRef.current
      const detail = detailRef.current
      const bottomRow = showLessRowRef.current
      if (!more || !detail || !bottomRow || collapsing.current) return setFloatVisible(false)
      const vh = window.innerHeight
      const moreRect = more.getBoundingClientRect()
      setFloatVisible(
        detail.getBoundingClientRect().bottom < vh * 0.5 &&
          moreRect.top < vh &&
          moreRect.bottom > 0 &&
          bottomRow.getBoundingClientRect().top > vh
      )
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [expanded])

  const collapse = () => {
    const intro = introRef.current
    const more = moreRef.current
    const learnMore = learnMoreRef.current
    collapsing.current = true
    setFloatVisible(false)
    if (!intro || !more || !learnMore || reducedMotion()) {
      collapsing.current = false
      setExpanded(false)
      return
    }
    intro.classList.add('line-clamp-6')
    const clampedHeight = intro.offsetHeight
    intro.classList.remove('line-clamp-6')

    // Height of the sticky nav + sticky sub-tab bar covering the top of the page.
    const nav = document.querySelector('nav')
    const tabBar = detailRef.current.previousElementSibling
    const stickyH = (nav ? nav.offsetHeight : 0) + (tabBar ? tabBar.offsetHeight : 0)
    const introTop = () =>
      Math.max(0, detailRef.current.getBoundingClientRect().top + window.scrollY - stickyH)

    // Keep what the user is looking at on screen while it collapses. First,
    // invisibly drop the parts of the content that are off-screen: the part
    // scrolled away above is removed and the scroll position compensated (with
    // the inner content shifted to match, so nothing on screen moves), and the
    // part below the fold is clipped off. Only the on-screen slice remains,
    // sitting right under the intro.
    const rect = more.getBoundingClientRect()
    const hiddenAbove = Math.max(0, Math.min(rect.height, stickyH - rect.top))
    const onScreen = Math.max(
      0,
      Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, stickyH)
    )
    // Read before shrinking: a shorter page makes the browser clamp scrollY.
    const startY = window.scrollY - hiddenAbove
    gsap.set(more, { overflow: 'hidden', height: onScreen })
    gsap.set(moreInnerRef.current, { y: -hiddenAbove })
    window.scrollTo({ top: startY, behavior: 'instant' })

    // Then collapse that slice while gliding back up to the intro, which slides
    // in from above as the content shrinks away beneath it.
    const scroll = { y: window.scrollY }
    gsap
      .timeline({
        defaults: { duration: 0.8, ease: 'power2.inOut' },
        onComplete: () => {
          // Commit the collapsed DOM synchronously before dropping the inline
          // heights, or one frame paints the fully expanded page.
          flushSync(() => setExpanded(false))
          gsap.set([intro, learnMore], { clearProps: 'height,overflow,opacity,visibility' })
          collapsing.current = false
        },
      })
      .fromTo(intro, { height: intro.offsetHeight, overflow: 'hidden' }, { height: clampedHeight }, 0)
      .to(more, { height: 0 }, 0)
      .to(
        scroll,
        {
          y: () => Math.min(scroll.y, introTop()),
          onUpdate: () => window.scrollTo({ top: scroll.y, behavior: 'instant' }),
        },
        0
      )
      .fromTo(
        learnMore,
        { height: 0, opacity: 0, visibility: 'visible' },
        { height: learnMoreHeight.current, opacity: 1, duration: 0.4, delay: 0.4 },
        0
      )
  }

  useLayoutEffect(() => {
    const intro = introRef.current
    const more = moreRef.current
    const learnMore = learnMoreRef.current
    if (!expanded || !intro || !more || !learnMore || reducedMotion()) return
    const tl = gsap
      .timeline({
        defaults: { duration: 0.8, ease: 'power2.inOut' },
        onComplete: () => {
          gsap.set([intro, more, learnMore], { clearProps: 'height,overflow,opacity,visibility' })
          ScrollTrigger.refresh()
        },
      })
      .fromTo(
        intro,
        { height: introHeightBeforeOpen.current, overflow: 'hidden' },
        { height: intro.scrollHeight },
        0
      )
      // Measured now, in the final (expanded) layout, before any tween runs.
      .fromTo(more, { height: 0, overflow: 'hidden' }, { height: visibleHeight(more) }, 0)
      .fromTo(
        learnMore,
        { height: learnMoreHeight.current, opacity: 1, visibility: 'visible' },
        { height: 0, opacity: 0, duration: 0.4 },
        0
      )
    return () => tl.kill()
  }, [expanded])

  useLayoutEffect(() => {
    if (!detailRef.current || !active) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        detailRef.current.querySelector('.detail-body'),
        { x: 44, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }
      )
    }, detailRef)
    return () => ctx.revert()
  }, [active])

  useEffect(() => {
    if (!active) return
    // An animated expand refreshes once its slide finishes; refreshing now, with
    // the new sections still folded to zero height, makes their reveals flicker.
    if (!expanded || reducedMotion()) ScrollTrigger.refresh()

    const justCollapsed = wasExpanded.current && !expanded
    wasExpanded.current = expanded
    if (justCollapsed && detailRef.current) {
      const top = detailRef.current.getBoundingClientRect().top + window.scrollY
      if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' })
    }
  }, [expanded, active])

  useEffect(() => {
    if (active || !picRowRef.current || !otherImages.length) return
    const ctx = gsap.context(() => {
      gsap.from(picRowRef.current.children, {
        opacity: 0,
        y: 30,
        duration: 0.6,
        ease: 'power2.out',
        stagger: 0.12,
        scrollTrigger: {
          trigger: picRowRef.current,
          start: 'top 90%',
        },
      })
      ScrollTrigger.refresh()
    })
    return () => ctx.revert()
  }, [active, otherImages.length])

  const currentDetail = active ? details[active] : null

  return (
    <div>
      <FlagshipPrograms />
      <SubTabs
        tabs={tabs}
        active={active}
        onChange={(key) => {
          setActive(key)
          setExpanded(false)
        }}
      />

      {currentDetail ? (
        <>
          <div
            ref={detailRef}
            className={`overflow-x-hidden px-6 py-8 sm:py-10 text-center text-white transition-colors duration-500 ease-out ${currentDetail.bg}`}
          >
            <div className="detail-body mx-auto max-w-3xl">
              {currentDetail.subtitle && (
                <p className="mb-2 text-xs sm:text-sm font-semibold uppercase tracking-wider text-white/75">
                  {t(currentDetail.subtitle)}
                </p>
              )}
              <p className="text-lg sm:text-xl font-semibold">
                {t(currentDetail.tagline)}
              </p>

              <div
                ref={introRef}
                id={`intro-${active}`}
                className={`mt-4 space-y-4 text-left text-sm sm:text-base leading-relaxed text-white/90 ${
                  expanded ? '' : 'line-clamp-6'
                }`}
              >
                {currentDetail.introParagraphs.map((paragraph, index) => (
                  <p key={index}>{t(paragraph)}</p>
                ))}
              </div>

              {/* Kept mounted and folded away (not removed) so the blue panel
                  shrinks smoothly instead of jumping when it's clicked. */}
              <div
                ref={learnMoreRef}
                className={expanded ? 'invisible h-0 overflow-hidden opacity-0' : ''}
                aria-hidden={expanded}
              >
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={expand}
                    tabIndex={expanded ? -1 : 0}
                    aria-expanded={expanded}
                    aria-controls={`more-${active}`}
                    className="mx-auto flex items-center gap-1.5 rounded-full border border-white/50 px-4 py-1.5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-white/15"
                  >
                    {t('Learn More')}
                    <FaChevronDown size={10} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {expanded && (
            <div ref={moreRef} id={`more-${active}`} className={currentDetail.tint}>
              <div ref={moreInnerRef}>
                {currentDetail.sections && <ProjectSections detail={currentDetail} />}
                <ProjectCallToAction detail={currentDetail} />
                {currentDetail.testimonials && <Testimonials detail={currentDetail} />}
                {/* Photos last, after the project information. */}
                {currentDetail.images?.length > 0 && (
                  <div className="pb-4">
                    <Carousel
                      images={currentDetail.images}
                      alt={currentDetail.short}
                      ringClass={currentDetail.ring}
                    />
                  </div>
                )}
                <div ref={showLessRowRef} className="flex justify-center px-6 pb-12 pt-2">
                  <button
                    type="button"
                    onClick={collapse}
                    aria-expanded={true}
                    aria-controls={`more-${active}`}
                    className={`flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold text-white shadow-sm transition-opacity duration-200 hover:opacity-90 ${currentDetail.bg}`}
                  >
                    {t('Show Less')}
                    <FaChevronDown size={10} className="rotate-180" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {expanded && (
            <button
              type="button"
              onClick={collapse}
              aria-expanded={true}
              aria-controls={`more-${active}`}
              aria-hidden={!floatVisible}
              tabIndex={floatVisible ? 0 : -1}
              className={`fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-white shadow-lg ring-1 ring-white/30 transition-all duration-300 ease-out hover:opacity-90 ${currentDetail.bg} ${
                floatVisible
                  ? 'translate-y-0 opacity-100'
                  : 'pointer-events-none translate-y-4 opacity-0'
              }`}
            >
              {t('Show Less')}
              <FaChevronDown size={10} className="rotate-180" aria-hidden="true" />
            </button>
          )}

          <OtherActivities withList={false} />
          {/* Other Activities photos — hidden for now.
          <div ref={picRowRef}>
            <Carousel
              images={otherImages}
              alt={t('Other activities')}
              ringClass="ring-gray-800"
            />
          </div>
          */}
        </>
      ) : (
        <>
          <OtherActivities withList />
          {/* Other Activities photos — hidden for now.
          <div ref={picRowRef}>
            <Carousel
              images={otherImages}
              alt={t('Other activities')}
              ringClass="ring-gray-800"
            />
          </div>
          */}
        </>
      )}
    </div>
  )
}

export default Projects