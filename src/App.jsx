import './App.css'
import { useBookingForm } from './hooks/useBookingForm.js'
import { events, faqs, gallery, hallCapacity, menus, plans } from './data/siteContent.js'
import { scrollToSection } from './utils/scrollTo.js'
import DetailsBand from './components/DetailsBand.jsx'
import EventSection from './components/EventSection.jsx'
import FaqContactSection from './components/FaqContactSection.jsx'
import Footer from './components/Footer.jsx'
import GallerySection from './components/GallerySection.jsx'
import Header from './components/Header.jsx'
import HelpBand from './components/HelpBand.jsx'
import HeroSection from './components/HeroSection.jsx'
import Lightbox from './components/Lightbox.jsx'
import MenuSection from './components/MenuSection.jsx'
import RequestSection from './components/RequestSection.jsx'
import SeatingSection from './components/SeatingSection.jsx'

function App() {
  const booking = useBookingForm()

  const openRequest = () => scrollToSection('request')
  const discussMenu = () => {
    booking.setSelectedMenu('')
    openRequest()
  }

  return (
    <div className="site-shell">
      <Header />
      <main>
        <HeroSection hallCapacity={hallCapacity} onChooseSeating={() => scrollToSection('events')} />
        <EventSection events={events} selectedEvent={booking.selectedEvent} otherEvent={booking.otherEvent} onChooseEvent={booking.chooseEvent} onOtherEventChange={booking.setOtherEvent} />
        <HelpBand onDiscuss={() => { booking.setNeedsHelp(true); openRequest() }} />
        <SeatingSection guestCount={booking.guestCount} suitablePlans={booking.suitablePlans} selectedPlan={booking.selectedPlan} onGuestChange={booking.handleGuestChange} onSelectPlan={booking.setSelectedPlan} onChoosePlan={() => scrollToSection('menu')} onOpenImage={booking.setLightbox} onDiscuss={openRequest} />
        <MenuSection menus={menus} activeMenu={booking.activeMenu} guestCount={booking.guestCount} menuTotal={booking.menuTotal} selectedMenu={booking.selectedMenu} onSelectMenu={booking.setSelectedMenu} onDiscuss={discussMenu} />
        <GallerySection gallery={gallery} onOpenImage={booking.setLightbox} />
        <DetailsBand hallCapacity={hallCapacity} />
        <RequestSection {...booking} plans={plans} onDateUnknownChange={booking.setDateUnknown} onNeedsHelpChange={booking.setNeedsHelp} onScrollTo={scrollToSection} />
        <FaqContactSection faqs={faqs} />
      </main>
      <Footer />
      {booking.lightbox && <Lightbox image={booking.lightbox} onClose={() => booking.setLightbox(null)} />}
    </div>
  )
}

export default App
