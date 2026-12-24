import { useMemo, useState } from 'react'
import { events, menus, plans } from '../data/siteContent.js'
import { createRequest } from '../services/requestsApi.js'
import { scrollToSection } from '../utils/scrollTo.js'

export function useBookingForm() {
  const [selectedEvent, setSelectedEvent] = useState('')
  const [otherEvent, setOtherEvent] = useState('')
  const [guestCount, setGuestCount] = useState(20)
  const [selectedPlan, setSelectedPlan] = useState('')
  const [selectedMenu, setSelectedMenu] = useState('')
  const [needsHelp, setNeedsHelp] = useState(false)
  const [lightbox, setLightbox] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submissionError, setSubmissionError] = useState('')
  const [savedRequestId, setSavedRequestId] = useState(null)
  const [dateUnknown, setDateUnknown] = useState(true)

  const suitablePlans = useMemo(
    () => plans.filter((plan) => guestCount >= plan.min && guestCount <= plan.max),
    [guestCount],
  )
  const activeMenu = menus.find((menu) => menu.id === selectedMenu)
  const activeEvent = events.find((item) => item.id === selectedEvent)
  const menuTotal = activeMenu ? activeMenu.price * guestCount : 0

  const chooseEvent = (id) => {
    setSelectedEvent(id)
    if (id !== 'other') setOtherEvent('')
    window.setTimeout(() => scrollToSection('seating'), 50)
  }

  const handleGuestChange = (value) => {
    if (value === '') {
      setGuestCount('')
      setSelectedPlan('')
      return
    }

    const nextValue = Number(value)
    setGuestCount(Number.isFinite(nextValue) && nextValue > 0 ? nextValue : '')
    const selected = plans.find((plan) => plan.id === selectedPlan)
    if (selected && (nextValue < selected.min || nextValue > selected.max)) setSelectedPlan('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setSubmitted(false)
    setSubmissionError('')

    const form = new FormData(event.currentTarget)
    const payload = {
      name: form.get('name'),
      phone: form.get('phone'),
      eventType: activeEvent?.title || '',
      otherEvent,
      guests: Number(guestCount),
      seatingId: selectedPlan,
      menuId: selectedMenu,
      eventDate: dateUnknown ? '' : form.get('date'),
      dateUnknown,
      eventTime: form.get('time'),
      comment: form.get('comment'),
      needsHelp,
      consent: form.get('consent') === 'accepted',
    }

    try {
      const result = await createRequest(payload)
      setSavedRequestId(result.id)
      setSubmitted(true)
    } catch (error) {
      setSubmissionError(error.message || 'Не удалось связаться с локальным сервером. Убедитесь, что запущен `npm run dev`.')
    } finally {
      setSubmitting(false)
    }
  }

  return {
    activeEvent,
    activeMenu,
    dateUnknown,
    guestCount,
    handleGuestChange,
    handleSubmit,
    lightbox,
    menuTotal,
    needsHelp,
    otherEvent,
    savedRequestId,
    selectedEvent,
    selectedMenu,
    selectedPlan,
    setDateUnknown,
    setLightbox,
    setNeedsHelp,
    setOtherEvent,
    setSelectedMenu,
    setSelectedPlan,
    chooseEvent,
    setSubmitting,
    submissionError,
    submitted,
    submitting,
    suitablePlans,
  }
}
