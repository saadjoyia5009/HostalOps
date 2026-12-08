from abc import ABC, abstractmethod

class Observer(ABC):
    """Subscriber interface: every interested party implements update()."""

    @abstractmethod
    def update(self, flight: "Flight") -> None:
        ...

class Subject(ABC):
    """Publisher interface: manages subscribers and notifies them."""

    @abstractmethod
    def attach(self, observer: Observer) -> None: ...
    @abstractmethod
    def detach(self, observer: Observer) -> None: ...
    @abstractmethod
    def notify(self) -> None: ...

class Flight(Subject):
    """Concrete subject: holds flight state and notifies observers on change."""
    def __init__(self, flight_no: str, gate: str, departure: str):
        self.flight_no = flight_no
        self._gate = gate
        self._departure = departure
        self._status = "On Time"
        self._observers: list[Observer] = []

    def attach(self, observer: Observer) -> None:
        if observer not in self._observers:
            self._observers.append(observer)
            print(f"[Flight {self.flight_no}] subscriber added: {observer.name}")
    def detach(self, observer: Observer) -> None:
        if observer in self._observers:
            self._observers.remove(observer)
            print(f"[Flight {self.flight_no}] subscriber removed: {observer.name}")

    def notify(self) -> None:
        for observer in list(self._observers):  # copy so observers may unsubscribe safely
            observer.update(self)

    @property
    def gate(self) -> str:
        return self._gate

    @property
    def departure(self) -> str:
        return self._departure

    @property
    def status(self) -> str:
        return self._status

    # --- state changes: each one triggers notification ---
    def change_gate(self, new_gate: str) -> None:
        self._gate = new_gate
        self.notify()

    def change_departure(self, new_time: str) -> None:
        self._departure = new_time
        self.notify()

    def set_status(self, status: str) -> None:
        self._status = status
        self.notify()


class PassengerApp(Observer):
    def __init__(self, name: str):
        self.name = name

    def update(self, flight: Flight) -> None:
        print(f"  [PassengerApp:{self.name}] {flight.flight_no}: "
              f"gate {flight.gate}, departs {flight.departure}, status {flight.status}")


class DisplayBoard(Observer):
    def __init__(self, name: str):
        self.name = name

    def update(self, flight: Flight) -> None:
        print(f"  [DisplayBoard:{self.name}] refreshing {flight.flight_no} "
              f"-> Gate {flight.gate} | {flight.departure} | {flight.status}")


class BaggageStaff(Observer):
    def __init__(self, name: str):
        self.name = name

    def update(self, flight: Flight) -> None:
        if flight.status == "Cancelled":
            print(f"  [Baggage:{self.name}] {flight.flight_no} cancelled - halt loading bags")
        else:
            print(f"  [Baggage:{self.name}] {flight.flight_no} bags routed to gate {flight.gate}")


class SMSService(Observer):
    def __init__(self, name: str):
        self.name = name

    def update(self, flight: Flight) -> None:
        print(f"  [SMS:{self.name}] Text sent: {flight.flight_no} is now '{flight.status}', "
              f"gate {flight.gate}, departs {flight.departure}")


class SmartwatchApp(Observer):
    """Added later without changing Flight or any other observer."""
    def __init__(self, name: str):
        self.name = name

    def update(self, flight: Flight) -> None:
        print(f"  [Smartwatch:{self.name}] vibrate: {flight.flight_no} {flight.status}")


if __name__ == "__main__":
    flight = Flight("PK-301", gate="A4", departure="14:30")

    app = PassengerApp("Ali")
    board = DisplayBoard("Terminal-1")
    bags = BaggageStaff("Team-B")
    sms = SMSService("Gateway")

    print("--- Subscribing ---")
    for s in (app, board, bags, sms):
        flight.attach(s)

    print("\n--- Event 1: gate change ---")
    flight.change_gate("B12")

    print("\n--- Event 2: delay ---")
    flight.change_departure("15:45")
    flight.set_status("Delayed")

    print("\n--- New subscriber joins (smartwatch) ---")
    watch = SmartwatchApp("Ali-Watch")
    flight.attach(watch)
    flight.set_status("Boarding")

    print("\n--- SMS service unsubscribes ---")
    flight.detach(sms)
    flight.set_status("Cancelled")

    print("\n--- Duplicate attach is ignored ---")
    flight.attach(app)