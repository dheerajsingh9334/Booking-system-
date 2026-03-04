import { BOOKING_EVENTS } from "../event/booking.event";
import eventBus from "../event/event";
import prisma from "../utils/dbconnect";

eventBus.on(BOOKING_EVENTS.CREATED, (data) => {
  console.log("Booking created Event", data);
});

eventBus.on(BOOKING_EVENTS.CANCELLED, (data) => {
  console.log("Booking cancelled Event", data);
});

eventBus.on(BOOKING_EVENTS.CONFIRMED, async ({ bookingId }) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        property: true,
        user: true,
      },
    });
    if (!booking) {
      return;
    }
    console.log("Booking confirmed:", bookingId);
  } catch (error) {
    console.error("Booking listener error:", error);
  }
});

eventBus.on(BOOKING_EVENTS.COMPLETED, async ({ bookingId }) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        property: true,
        user: true,
      },
    });
    if (!booking) {
      return;
    }
    console.log("Booking completed:", bookingId);
  } catch (error) {
    console.error("Booking completed listener error:", error);
  }
});
