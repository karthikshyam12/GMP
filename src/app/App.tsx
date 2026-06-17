import { useState, useMemo } from "react";
import { Search, Clock, AlertCircle, Plus, X, ChevronRight, Car, Key, CreditCard, User, MapPin, Phone } from "lucide-react";

// ─── Types ──────────────────────────────────────────────────────────────────

type VehicleStatus = "Parked" | "Retrieval Requested" | "Retrieving" | "Done";
type PaymentStatus = "Pre-authorized" | "Paid" | "Pending" | "Complimentary";
type ValetStatus = "Available" | "Parking" | "Retrieving";

interface TimelineEvent {
  time: string;
  event: string;
}

interface Vehicle {
  id: string;
  ticketId: string;
  vehicle: string;
  guest: string;
  guestPhone: string;
  licensePlate: string;
  status: VehicleStatus;
  parkingSpot: string;
  zone: string;
  keyRack: string;
  keyStatus: string;
  assignedValet: string;
  arrivalTime: string;
  waitTime: string;
  paymentStatus: PaymentStatus;
  paymentAmount: string;
  tip: string;
  timeline: TimelineEvent[];
}

interface Valet {
  id: string;
  name: string;
  initials: string;
  status: ValetStatus;
  completedTickets: number;
}

// ─── Mock Data ──────────────────────────────────────────────────────────────

const VALETS: Valet[] = [
  { id: "v1", name: "Marcus Chen", initials: "MC", status: "Parking", completedTickets: 25 },
  { id: "v2", name: "Sofia Martinez", initials: "SM", status: "Retrieving", completedTickets: 18 },
  { id: "v3", name: "James Porter", initials: "JP", status: "Available", completedTickets: 31 },
  { id: "v4", name: "Taylor Kim", initials: "TK", status: "Available", completedTickets: 14 },
];

const VEHICLES: Vehicle[] = [
  {
    id: "1",
    ticketId: "VLT-2401",
    vehicle: "Tesla Model 3",
    guest: "Sarah Johnson",
    guestPhone: "+1 (310) 555-0182",
    licensePlate: "ABC-1234",
    status: "Parked",
    parkingSpot: "A-12",
    zone: "Zone A",
    keyRack: "R1",
    keyStatus: "In Rack",
    assignedValet: "Marcus Chen",
    arrivalTime: "12:15 PM",
    waitTime: "—",
    paymentStatus: "Pre-authorized",
    paymentAmount: "$35.00",
    tip: "$5.00",
    timeline: [
      { time: "12:15 PM", event: "Vehicle Checked In" },
      { time: "12:18 PM", event: "Vehicle Parked" },
      { time: "12:19 PM", event: "Key Stored" },
    ],
  },
  {
    id: "2",
    ticketId: "VLT-2406",
    vehicle: "BMW X5",
    guest: "Michael Chen",
    guestPhone: "+1 (424) 555-0137",
    licensePlate: "XYZ-5678",
    status: "Retrieval Requested",
    parkingSpot: "B-08",
    zone: "Zone B",
    keyRack: "R3",
    keyStatus: "In Rack",
    assignedValet: "Sofia Martinez",
    arrivalTime: "11:45 AM",
    waitTime: "4m",
    paymentStatus: "Pre-authorized",
    paymentAmount: "$35.00",
    tip: "$0.00",
    timeline: [
      { time: "11:45 AM", event: "Vehicle Checked In" },
      { time: "11:49 AM", event: "Vehicle Parked" },
      { time: "11:50 AM", event: "Key Stored" },
      { time: "1:42 PM", event: "Retrieval Requested" },
      { time: "1:43 PM", event: "Assigned to Valet" },
    ],
  },
  {
    id: "3",
    ticketId: "VLT-4245",
    vehicle: "Audi Q7",
    guest: "Robert Taylor",
    guestPhone: "+1 (213) 555-0249",
    licensePlate: "SUV-4567",
    status: "Retrieving",
    parkingSpot: "B-22",
    zone: "Zone B",
    keyRack: "R4",
    keyStatus: "With Valet",
    assignedValet: "James Porter",
    arrivalTime: "1:50 PM",
    waitTime: "2m",
    paymentStatus: "Pre-authorized",
    paymentAmount: "$35.00",
    tip: "$10.00",
    timeline: [
      { time: "1:50 PM", event: "Vehicle Checked In" },
      { time: "1:54 PM", event: "Vehicle Parked" },
      { time: "1:55 PM", event: "Key Stored" },
      { time: "3:10 PM", event: "Retrieval Requested" },
      { time: "3:11 PM", event: "Assigned to Valet" },
      { time: "3:13 PM", event: "Vehicle Retrieved" },
    ],
  },
  {
    id: "4",
    ticketId: "VLT-3532",
    vehicle: "Lexus RX",
    guest: "Amanda Martinez",
    guestPhone: "+1 (323) 555-0194",
    licensePlate: "ECO-7890",
    status: "Parked",
    parkingSpot: "R2-15",
    zone: "Zone R2",
    keyRack: "R5",
    keyStatus: "In Rack",
    assignedValet: "Marcus Chen",
    arrivalTime: "9:15 AM",
    waitTime: "—",
    paymentStatus: "Pre-authorized",
    paymentAmount: "$35.00",
    tip: "$0.00",
    timeline: [
      { time: "9:15 AM", event: "Vehicle Checked In" },
      { time: "9:19 AM", event: "Vehicle Parked" },
      { time: "9:20 AM", event: "Key Stored" },
    ],
  },
  {
    id: "5",
    ticketId: "VLT-3890",
    vehicle: "Range Rover",
    guest: "Patricia Moore",
    guestPhone: "+1 (310) 555-0328",
    licensePlate: "TRK-5432",
    status: "Parked",
    parkingSpot: "C-04",
    zone: "Zone C",
    keyRack: "R2",
    keyStatus: "In Rack",
    assignedValet: "Taylor Kim",
    arrivalTime: "10:30 AM",
    waitTime: "—",
    paymentStatus: "Pre-authorized",
    paymentAmount: "$35.00",
    tip: "$0.00",
    timeline: [
      { time: "10:30 AM", event: "Vehicle Checked In" },
      { time: "10:34 AM", event: "Vehicle Parked" },
      { time: "10:35 AM", event: "Key Stored" },
    ],
  },
  {
    id: "6",
    ticketId: "VLT-3120",
    vehicle: "Mercedes C-Class",
    guest: "David Wilson",
    guestPhone: "+1 (424) 555-0411",
    licensePlate: "MER-2211",
    status: "Done",
    parkingSpot: "A-07",
    zone: "Zone A",
    keyRack: "R6",
    keyStatus: "Returned",
    assignedValet: "Sofia Martinez",
    arrivalTime: "8:00 AM",
    waitTime: "—",
    paymentStatus: "Paid",
    paymentAmount: "$35.00",
    tip: "$8.00",
    timeline: [
      { time: "8:00 AM", event: "Vehicle Checked In" },
      { time: "8:04 AM", event: "Vehicle Parked" },
      { time: "8:05 AM", event: "Key Stored" },
      { time: "11:30 AM", event: "Retrieval Requested" },
      { time: "11:31 AM", event: "Assigned to Valet" },
      { time: "11:34 AM", event: "Vehicle Retrieved" },
      { time: "11:36 AM", event: "Payment Completed" },
      { time: "11:37 AM", event: "Vehicle Handed Off" },
    ],
  },
];

// ─── Status helpers ─────────────────────────────────────────────────────────

const STATUS_DOT: Record<VehicleStatus, string> = {
  "Parked": "bg-[#00c950]",
  "Retrieval Requested": "bg-[#ff6900]",
  "Retrieving": "bg-[#2b7fff]",
  "Done": "bg-[#737373]",
};

const VALET_STATUS_DOT: Record<ValetStatus, string> = {
  "Available": "bg-[#00c950]",
  "Parking": "bg-[#ff8904]",
  "Retrieving": "bg-[#2b7fff]",
};

// ─── Shared Components ───────────────────────────────────────────────────────

function StatusBadge({ status }: { status: VehicleStatus }) {
  return (
    <div className="inline-flex h-[22px] items-center gap-[6px] overflow-clip px-[9px] py-[3px] rounded-[8px] border border-[rgba(0,0,0,0.1)] whitespace-nowrap">
      <div className={`${STATUS_DOT[status]} rounded-full size-[6px] shrink-0`} />
      <span className="font-['Inter',sans-serif] font-normal text-[12px] leading-[16px] text-[#0a0a0a]">{status}</span>
    </div>
  );
}

function ValetStatusBadge({ status }: { status: ValetStatus }) {
  return (
    <div className="inline-flex h-[22px] items-center gap-[6px] overflow-clip px-[9px] py-[3px] rounded-[8px] border border-[rgba(0,0,0,0.1)] whitespace-nowrap">
      <div className={`${VALET_STATUS_DOT[status]} rounded-full size-[6px] shrink-0`} />
      <span className="font-['Inter',sans-serif] font-normal text-[12px] leading-[16px] text-[#0a0a0a]">{status}</span>
    </div>
  );
}

function PillBadge({ children }: { children: React.ReactNode }) {
  return (
    <div className="inline-flex h-[22px] items-center justify-center overflow-clip px-[9px] py-[3px] rounded-[8px] border border-[rgba(0,0,0,0.1)] whitespace-nowrap">
      <span className="font-['Inter',sans-serif] font-normal text-[12px] leading-[16px] text-[#0a0a0a]">{children}</span>
    </div>
  );
}

function PlateBadge({ plate }: { plate: string }) {
  return (
    <div className="inline-flex h-[18px] items-center bg-[#ececf0] rounded-[4px] px-[6px]">
      <span className="font-['Menlo','Courier_New',monospace] text-[12px] leading-[16px] text-[#0a0a0a]">{plate}</span>
    </div>
  );
}

// ─── Sort Icon ────────────────────────────────────────────────────────────────

function SortIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="opacity-40">
      <path d="M10.5 8L8.5 10L6.5 8" stroke="#0A0A0A" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.5 10V2" stroke="#0A0A0A" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M1.5 4L3.5 2L5.5 4" stroke="#0A0A0A" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3.5 2V10" stroke="#0A0A0A" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Action Icons (from Figma) ────────────────────────────────────────────────

// Black circular UserCheck button — used for Parked vehicles
function ParkedActionButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="relative bg-black border border-[#dadada] overflow-clip rounded-[17px] size-[33px] inline-flex items-center justify-center hover:opacity-80 transition-opacity"
    >
      <div className="absolute -translate-x-1/2 -translate-y-1/2 left-[calc(50%+1px)] size-[19px] top-1/2">
        <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 19 19">
          <g clipPath="url(#uc_clip)">
            <path
              d="M10.6875 11.7028C11.6183 11.1231 12.3349 10.256 12.729 9.23272C13.1231 8.20944 13.1732 7.08564 12.8717 6.03135C12.5702 4.97706 11.9336 4.04964 11.0581 3.38941C10.1826 2.72917 9.11588 2.37203 8.01934 2.37203C6.92279 2.37203 5.85607 2.72917 4.98058 3.38941C4.10508 4.04964 3.46843 4.97706 3.16695 6.03135C2.86547 7.08564 2.91557 8.20944 3.30966 9.23272C3.70375 10.256 4.4204 11.1231 5.35117 11.7028C3.81855 12.2045 2.43957 13.1419 1.33074 14.4615C1.22937 14.5821 1.18004 14.738 1.19361 14.8949C1.20718 15.0519 1.28254 15.197 1.40311 15.2983C1.52367 15.3997 1.67957 15.449 1.8365 15.4355C1.99343 15.4219 2.13855 15.3465 2.23992 15.226C3.72949 13.4477 5.78238 12.4688 8.01562 12.4688C10.2489 12.4688 12.3018 13.4477 13.795 15.226C13.8964 15.3465 14.0415 15.4219 14.1985 15.4355C14.3554 15.449 14.5113 15.3997 14.6319 15.2983C14.7524 15.197 14.8278 15.0519 14.8413 14.8949C14.8549 14.738 14.8056 14.5821 14.7042 14.4615C13.5954 13.1419 12.2164 12.2045 10.6875 11.7028ZM4.15625 7.42188C4.15625 6.65856 4.3826 5.91239 4.80667 5.27772C5.23075 4.64305 5.8335 4.14838 6.53871 3.85628C7.24391 3.56417 8.01991 3.48774 8.76855 3.63666C9.5172 3.78557 10.2049 4.15314 10.7446 4.69288C11.2844 5.23263 11.6519 5.9203 11.8008 6.66895C11.9498 7.41759 11.8733 8.19359 11.5812 8.89879C11.2891 9.604 10.7944 10.2068 10.1598 10.6308C9.52511 11.0549 8.77894 11.2813 8.01562 11.2813C6.99242 11.2801 6.01145 10.8731 5.28794 10.1496C4.56442 9.42605 4.15743 8.44508 4.15625 7.42188ZM18.8263 9.92008L16.4513 12.2951C16.3962 12.3503 16.3307 12.3941 16.2586 12.424C16.1865 12.4538 16.1093 12.4692 16.0312 12.4692C15.9532 12.4692 15.876 12.4538 15.8039 12.424C15.7318 12.3941 15.6663 12.3503 15.6112 12.2951L14.4237 11.1076C14.3123 10.9962 14.2497 10.8451 14.2497 10.6875C14.2497 10.5299 14.3123 10.3788 14.4237 10.2674C14.5351 10.156 14.6862 10.0934 14.8437 10.0934C15.0013 10.0934 15.1524 10.156 15.2638 10.2674L16.0312 11.0356L17.9862 9.07992C18.0976 8.96851 18.2487 8.90592 18.4062 8.90592C18.5638 8.90592 18.7149 8.96851 18.8263 9.07992C18.9377 9.19133 19.0003 9.34244 19.0003 9.5C19.0003 9.65756 18.9377 9.80867 18.8263 9.92008Z"
              fill="white"
            />
          </g>
          <defs>
            <clipPath id="uc_clip">
              <rect fill="white" height="19" width="19" />
            </clipPath>
          </defs>
        </svg>
      </div>
    </button>
  );
}

// Eye icon button — used for Retrieval Requested, Retrieving, Done
function EyeActionButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center justify-center rounded-[8px] size-[32px] hover:bg-[#f5f5f5] transition-colors"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path
          d="M1.37467 7.768C1.31911 7.91768 1.31911 8.08232 1.37467 8.232C1.9158 9.5441 2.83434 10.666 4.01385 11.4554C5.19335 12.2448 6.5807 12.6663 8 12.6663C9.4193 12.6663 10.8066 12.2448 11.9862 11.4554C13.1657 10.666 14.0842 9.5441 14.6253 8.232C14.6809 8.08232 14.6809 7.91768 14.6253 7.768C14.0842 6.4559 13.1657 5.33403 11.9862 4.5446C10.8066 3.75517 9.4193 3.33374 8 3.33374C6.5807 3.33374 5.19335 3.75517 4.01385 4.5446C2.83434 5.33403 1.9158 6.4559 1.37467 7.768Z"
          stroke="#0A0A0A"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.33333"
        />
        <path
          d="M8 10C9.10457 10 10 9.10457 10 8C10 6.89543 9.10457 6 8 6C6.89543 6 6 6.89543 6 8C6 9.10457 6.89543 10 8 10Z"
          stroke="#0A0A0A"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.33333"
        />
      </svg>
    </button>
  );
}

function VehicleActionButton({ vehicle, onClick }: { vehicle: Vehicle; onClick: () => void }) {
  if (vehicle.status === "Parked") {
    return <ParkedActionButton onClick={onClick} />;
  }
  return <EyeActionButton onClick={onClick} />;
}

// ─── Vehicle Detail Drawer ────────────────────────────────────────────────────

function VehicleDrawer({ vehicle, onClose }: { vehicle: Vehicle; onClose: () => void }) {
  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/20 z-40"
        onClick={onClose}
      />
      {/* Panel */}
      <div className="fixed top-0 right-0 h-full w-[400px] bg-white z-50 shadow-xl flex flex-col overflow-hidden border-l border-[rgba(0,0,0,0.1)]">
        {/* Header */}
        <div className="flex items-center justify-between px-[24px] py-[18px] border-b border-[rgba(0,0,0,0.1)] shrink-0">
          <div className="flex flex-col gap-[2px]">
            <span className="font-['Inter',sans-serif] font-semibold text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px]">{vehicle.ticketId}</span>
            <span className="font-['Inter',sans-serif] font-normal text-[12px] leading-[16px] text-[#717182]">Vehicle Details</span>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center size-[32px] rounded-[8px] hover:bg-[#f5f5f5] transition-colors"
          >
            <X size={16} color="#0a0a0a" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-[24px] py-[20px] flex flex-col gap-[24px]">

          {/* Vehicle Section */}
          <section>
            <div className="flex items-center gap-[8px] mb-[12px]">
              <div className="size-[28px] bg-[rgba(236,236,240,0.6)] rounded-[6px] flex items-center justify-center border border-[rgba(0,0,0,0.1)]">
                <Car size={14} color="#5e5e5e" />
              </div>
              <span className="font-['Inter',sans-serif] font-medium text-[13px] leading-[20px] text-[#0a0a0a]">Vehicle</span>
            </div>
            <div className="bg-[#fafafa] rounded-[10px] border border-[rgba(0,0,0,0.08)] p-[16px] flex flex-col gap-[12px]">
              <DrawerRow label="Vehicle" value={vehicle.vehicle} />
              <DrawerRow label="License Plate" value={<PlateBadge plate={vehicle.licensePlate} />} />
              <DrawerRow label="Guest" value={vehicle.guest} />
              <DrawerRow label="Phone" value={<span className="flex items-center gap-[6px]"><Phone size={12} color="#717182" />{vehicle.guestPhone}</span>} />
            </div>
          </section>

          {/* Parking Section */}
          <section>
            <div className="flex items-center gap-[8px] mb-[12px]">
              <div className="size-[28px] bg-[rgba(236,236,240,0.6)] rounded-[6px] flex items-center justify-center border border-[rgba(0,0,0,0.1)]">
                <MapPin size={14} color="#5e5e5e" />
              </div>
              <span className="font-['Inter',sans-serif] font-medium text-[13px] leading-[20px] text-[#0a0a0a]">Parking</span>
            </div>
            <div className="bg-[#fafafa] rounded-[10px] border border-[rgba(0,0,0,0.08)] p-[16px] flex flex-col gap-[12px]">
              <DrawerRow label="Zone" value={vehicle.zone} />
              <DrawerRow label="Parking Spot" value={vehicle.parkingSpot} />
              <DrawerRow label="Assigned Valet" value={vehicle.assignedValet} />
            </div>
          </section>

          {/* Key Section */}
          <section>
            <div className="flex items-center gap-[8px] mb-[12px]">
              <div className="size-[28px] bg-[rgba(236,236,240,0.6)] rounded-[6px] flex items-center justify-center border border-[rgba(0,0,0,0.1)]">
                <Key size={14} color="#5e5e5e" />
              </div>
              <span className="font-['Inter',sans-serif] font-medium text-[13px] leading-[20px] text-[#0a0a0a]">Key</span>
            </div>
            <div className="bg-[#fafafa] rounded-[10px] border border-[rgba(0,0,0,0.08)] p-[16px] flex flex-col gap-[12px]">
              <DrawerRow label="Rack Number" value={vehicle.keyRack} />
              <DrawerRow label="Key Status" value={vehicle.keyStatus} />
            </div>
          </section>

          {/* Payment Section */}
          <section>
            <div className="flex items-center gap-[8px] mb-[12px]">
              <div className="size-[28px] bg-[rgba(236,236,240,0.6)] rounded-[6px] flex items-center justify-center border border-[rgba(0,0,0,0.1)]">
                <CreditCard size={14} color="#5e5e5e" />
              </div>
              <span className="font-['Inter',sans-serif] font-medium text-[13px] leading-[20px] text-[#0a0a0a]">Payment</span>
            </div>
            <div className="bg-[#fafafa] rounded-[10px] border border-[rgba(0,0,0,0.08)] p-[16px] flex flex-col gap-[12px]">
              <DrawerRow label="Amount" value={vehicle.paymentAmount} />
              <DrawerRow label="Payment Status" value={<PillBadge>{vehicle.paymentStatus}</PillBadge>} />
              <DrawerRow label="Tip" value={vehicle.tip} />
            </div>
          </section>

          {/* Activity Timeline */}
          <section>
            <div className="flex items-center gap-[8px] mb-[12px]">
              <div className="size-[28px] bg-[rgba(236,236,240,0.6)] rounded-[6px] flex items-center justify-center border border-[rgba(0,0,0,0.1)]">
                <Clock size={14} color="#5e5e5e" />
              </div>
              <span className="font-['Inter',sans-serif] font-medium text-[13px] leading-[20px] text-[#0a0a0a]">Activity Timeline</span>
            </div>
            <div className="flex flex-col">
              {vehicle.timeline.map((event, i) => (
                <div key={i} className="flex gap-[12px]">
                  <div className="flex flex-col items-center">
                    <div className="size-[8px] rounded-full bg-[#0a0a0a] mt-[6px] shrink-0" />
                    {i < vehicle.timeline.length - 1 && (
                      <div className="w-px flex-1 bg-[rgba(0,0,0,0.1)] my-[4px]" />
                    )}
                  </div>
                  <div className="pb-[14px]">
                    <p className="font-['Inter',sans-serif] font-medium text-[13px] leading-[20px] text-[#0a0a0a]">{event.event}</p>
                    <p className="font-['Inter',sans-serif] font-normal text-[12px] leading-[16px] text-[#717182]">{event.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

function DrawerRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-[8px]">
      <span className="font-['Inter',sans-serif] font-normal text-[12px] leading-[16px] text-[#717182] shrink-0">{label}</span>
      <span className="font-['Inter',sans-serif] font-medium text-[13px] leading-[20px] text-[#0a0a0a] text-right">{value}</span>
    </div>
  );
}

// ─── Navigation Header ────────────────────────────────────────────────────────

function NavHeader({ activeTab, setActiveTab }: { activeTab: string; setActiveTab: (t: string) => void }) {
  const now = new Date();
  const timeStr = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  const tabs = ["Home", "Valets", "Settings"];

  return (
    <div className="bg-white border-b border-[#e5e5e5] h-[56px] flex items-center gap-[16px] px-[24px] sticky top-0 z-30 w-full">
      {/* Logo */}
      <span className="font-['Inter',sans-serif] font-semibold text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px] shrink-0">GMP Valet</span>

      {/* Divider */}
      <div className="bg-[rgba(0,0,0,0.1)] h-[56px] w-px shrink-0" />

      {/* Location */}
      <div className="flex items-center gap-[12px] shrink-0">
        <span className="font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px]">Hotel Downtown</span>
        <div className="inline-flex h-[22px] items-center gap-[6px] overflow-clip px-[9px] py-[3px] rounded-[8px] border border-[rgba(0,0,0,0.1)]">
          <div className="bg-[#00c950] rounded-full size-[6px]" />
          <span className="font-['Inter',sans-serif] font-normal text-[12px] leading-[16px] text-[#0a0a0a]">Active</span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-[#f5f5f5] h-[36px] rounded-[10px] shrink-0 p-[3px] flex items-center">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`h-[29px] px-[12px] py-[4px] rounded-[8px] font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] transition-all ${
              activeTab === tab
                ? "bg-white shadow-[0px_1px_1.5px_rgba(0,0,0,0.1)] border border-[#e5e5e5]"
                : "hover:bg-white/50"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Time + Incidents */}
      <div className="flex items-center gap-[4px]">
        <div className="flex items-center gap-[6px] px-[12px]">
          <Clock size={14} color="#737373" />
          <span className="font-['Inter',sans-serif] font-normal text-[14px] leading-[20px] text-[#737373] tracking-[-0.15px]">{timeStr}</span>
        </div>
        <button className="h-[32px] flex items-center gap-[8px] px-[10px] rounded-[8px] hover:bg-[#f5f5f5] transition-colors">
          <AlertCircle size={16} color="#737373" />
          <span className="font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#737373] text-center tracking-[-0.15px]">Incidents</span>
        </button>
        <button className="bg-[#030213] flex items-center gap-[8px] h-[32px] px-[10px] rounded-[8px]">
          <Plus size={16} color="white" />
          <span className="font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-white text-center tracking-[-0.15px]">Check In Vehicle</span>
        </button>
      </div>
    </div>
  );
}

// ─── KPI Cards ────────────────────────────────────────────────────────────────

function KpiCard({ label, value, sub, icon: Icon }: { label: string; value: string | number; sub: string; icon: React.ElementType }) {
  return (
    <div className="bg-white rounded-[14px] border border-[rgba(0,0,0,0.1)] p-[24px] flex flex-col gap-[12px] min-w-[200px] flex-1">
      <div className="flex items-center justify-between">
        <span className="font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#5e5e5e] tracking-[-0.15px]">{label}</span>
        <div className="bg-[rgba(236,236,240,0.6)] rounded-[8px] size-[32px] flex items-center justify-center border border-[rgba(0,0,0,0.1)]">
          <Icon size={16} color="#5e5e5e" />
        </div>
      </div>
      <div>
        <p className="font-['Inter',sans-serif] font-semibold text-[30px] leading-[36px] text-[#0a0a0a] tracking-[-0.35px]">{value}</p>
        <p className="font-['Inter',sans-serif] font-normal text-[12px] leading-[16px] text-[#5e5e5e] mt-[4px]">{sub}</p>
      </div>
    </div>
  );
}

// ─── Home Page ────────────────────────────────────────────────────────────────

function HomePage() {
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const filters = ["All", "Requested", "Retrieving", "Parked", "Done"];

  const filtered = useMemo(() => {
    let list = VEHICLES;
    if (activeFilter !== "All") {
      const statusMap: Record<string, VehicleStatus> = {
        "Requested": "Retrieval Requested",
        "Retrieving": "Retrieving",
        "Parked": "Parked",
        "Done": "Done",
      };
      list = list.filter((v) => v.status === statusMap[activeFilter]);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (v) =>
          v.ticketId.toLowerCase().includes(q) ||
          v.vehicle.toLowerCase().includes(q) ||
          v.licensePlate.toLowerCase().includes(q) ||
          v.guest.toLowerCase().includes(q)
      );
    }
    return list;
  }, [activeFilter, search]);

  const activeVehicles = VEHICLES.filter((v) => v.status !== "Done").length;
  const pendingRetrievals = VEHICLES.filter((v) => v.status === "Retrieval Requested").length;
  const availableValets = VALETS.filter((v) => v.status === "Available").length;
  const keysInRack = VEHICLES.filter((v) => v.keyStatus === "In Rack").length;

  return (
    <div className="bg-[#fafafa] min-h-full p-[24px] flex flex-col gap-[20px]">
      {/* KPI Cards */}
      <div className="flex gap-[12px] flex-wrap">
        <KpiCard label="Active Vehicles" value={activeVehicles} sub="Today" icon={Car} />
        <KpiCard label="Pending Retrievals" value={pendingRetrievals} sub={`${pendingRetrievals === 0 ? "0" : pendingRetrievals} unassigned`} icon={Clock} />
        <KpiCard label="Available Valets" value={availableValets} sub={`${VALETS.filter((v) => v.status !== "Available").length} currently active`} icon={User} />
        <KpiCard label="Avg Retrieval Time" value="5.2 min" sub="−0.8 min from SLA" icon={Clock} />
        <KpiCard label="Keys in Rack" value={keysInRack} sub="12% Used" icon={Key} />
      </div>

      {/* Vehicle Table Card */}
      <div className="bg-white rounded-[12px] border border-[rgba(0,0,0,0.1)] flex flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-[16px] py-[12px] gap-[12px]">
          {/* Filter tabs */}
          <div className="bg-[#f5f5f5] h-[36px] rounded-[10px] p-[3px] flex items-center border border-[#dfdfdf] shrink-0">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`h-[29px] px-[12px] py-[4px] rounded-[8px] font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] transition-all ${
                  activeFilter === f
                    ? "bg-white shadow-[0px_1px_1.5px_rgba(0,0,0,0.1)] border border-[#e5e5e5]"
                    : "hover:bg-white/50"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative rounded-[8px] border border-[#ececec] bg-white min-w-[220px] w-[362px]">
            <Search size={16} color="#717182" className="absolute left-[10px] top-[10px]" />
            <input
              type="text"
              placeholder="Search ticket, vehicle, plate, guest…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-[36px] pl-[33px] pr-[13px] py-[5px] font-['Inter',sans-serif] font-normal text-[14px] leading-[normal] text-[#0a0a0a] placeholder:text-[#717182] bg-transparent outline-none rounded-[8px] tracking-[-0.15px]"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="bg-[#f5f5f5] border-b border-[#f5f5f5]">
                <th className="text-left px-[8px] py-[10px] font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px] whitespace-nowrap w-[90px]">Ticket</th>
                <th className="text-left px-[8px] py-[10px] font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px] whitespace-nowrap w-[150px]">Vehicle / Guest</th>
                <th className="text-left px-[8px] py-[10px] font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px] whitespace-nowrap w-[90px]">Plate</th>
                <th className="text-left px-[8px] py-[10px] font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px] whitespace-nowrap w-[160px]">
                  <span className="flex items-center gap-[6px]">Status <SortIcon /></span>
                </th>
                <th className="text-left px-[8px] py-[10px] font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px] whitespace-nowrap w-[70px]">Spot</th>
                <th className="text-left px-[8px] py-[10px] font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px] whitespace-nowrap w-[60px]">Key</th>
                <th className="text-left px-[8px] py-[10px] font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px] whitespace-nowrap w-[60px]">
                  <span className="flex items-center gap-[6px]">Wait <SortIcon /></span>
                </th>
                <th className="text-left px-[8px] py-[10px] font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px] whitespace-nowrap w-[120px]">Valet</th>
                <th className="text-left px-[8px] py-[10px] font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px] whitespace-nowrap w-[90px]">
                  <span className="flex items-center gap-[6px]">Arrived <SortIcon /></span>
                </th>
                <th className="text-left px-[8px] py-[10px] font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px] whitespace-nowrap w-[120px]">Payment</th>
                <th className="text-right px-[8px] py-[10px] font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px] whitespace-nowrap w-[80px]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={11} className="text-center py-[40px] font-['Inter',sans-serif] font-normal text-[14px] text-[#717182]">No vehicles found</td>
                </tr>
              ) : (
                filtered.map((v) => (
                  <tr key={v.id} className="border-b border-[rgba(0,0,0,0.1)] hover:bg-[#fafafa] transition-colors">
                    <td className="px-[8px] py-[0px] h-[53px] align-middle">
                      <span className="font-['Menlo','Courier_New',monospace] text-[12px] leading-[16px] text-[#0a0a0a]">{v.ticketId}</span>
                    </td>
                    <td className="px-[8px] py-[0px] h-[53px] align-middle">
                      <div>
                        <p className="font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px]">{v.vehicle}</p>
                        <p className="font-['Inter',sans-serif] font-normal text-[12px] leading-[16px] text-[#717182]">{v.guest}</p>
                      </div>
                    </td>
                    <td className="px-[8px] py-[0px] h-[53px] align-middle">
                      <PlateBadge plate={v.licensePlate} />
                    </td>
                    <td className="px-[8px] py-[0px] h-[53px] align-middle">
                      <StatusBadge status={v.status} />
                    </td>
                    <td className="px-[8px] py-[0px] h-[53px] align-middle">
                      <span className="font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px]">{v.parkingSpot}</span>
                    </td>
                    <td className="px-[8px] py-[0px] h-[53px] align-middle">
                      <PillBadge>{v.keyRack}</PillBadge>
                    </td>
                    <td className="px-[8px] py-[0px] h-[53px] align-middle">
                      <span className="font-['Inter',sans-serif] font-normal text-[14px] leading-[20px] text-[#717182] tracking-[-0.15px]">{v.waitTime}</span>
                    </td>
                    <td className="px-[8px] py-[0px] h-[53px] align-middle">
                      <span className="font-['Inter',sans-serif] font-normal text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px]">{v.assignedValet}</span>
                    </td>
                    <td className="px-[8px] py-[0px] h-[53px] align-middle">
                      <span className="font-['Inter',sans-serif] font-normal text-[14px] leading-[20px] text-[#717182] tracking-[-0.15px]">{v.arrivalTime}</span>
                    </td>
                    <td className="px-[8px] py-[0px] h-[53px] align-middle">
                      <PillBadge>{v.paymentStatus}</PillBadge>
                    </td>
                    <td className="px-[8px] py-[0px] h-[53px] align-middle text-right">
                      <VehicleActionButton vehicle={v} onClick={() => setSelectedVehicle(v)} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedVehicle && (
        <VehicleDrawer vehicle={selectedVehicle} onClose={() => setSelectedVehicle(null)} />
      )}
    </div>
  );
}

// ─── Valets Page ──────────────────────────────────────────────────────────────

function ValetsPage() {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search.trim()) return VALETS;
    const q = search.toLowerCase();
    return VALETS.filter((v) => v.name.toLowerCase().includes(q));
  }, [search]);

  return (
    <div className="bg-[#fafafa] min-h-full p-[24px] flex flex-col gap-[20px]">
      <div className="bg-white rounded-[12px] border border-[rgba(0,0,0,0.1)] flex flex-col gap-[8px] px-[15px] py-[14px]">
        {/* Header row */}
        <div className="flex items-center justify-between">
          <span className="font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px]">Valets</span>
          <div className="relative rounded-[8px] border border-[#ececec] bg-white min-w-[220px] w-[362px]">
            <Search size={16} color="#717182" className="absolute left-[10px] top-[10px]" />
            <input
              type="text"
              placeholder="Search Valets"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-[36px] pl-[33px] pr-[13px] py-[5px] font-['Inter',sans-serif] font-normal text-[14px] leading-[normal] text-[#0a0a0a] placeholder:text-[#717182] bg-transparent outline-none rounded-[8px] tracking-[-0.15px]"
            />
          </div>
        </div>

        {/* Table */}
        <div className="rounded-[10px] border border-[rgba(0,0,0,0.1)] overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-[#f5f5f5] border-b border-[#f5f5f5]">
                <th className="text-left px-[8px] py-[10px] font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px] w-[80px]">Ticket</th>
                <th className="text-left px-[8px] py-[10px] font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px]">Valet</th>
                <th className="text-left px-[8px] py-[10px] font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px]">
                  <span className="flex items-center gap-[6px]">Status <SortIcon /></span>
                </th>
                <th className="text-left px-[8px] py-[10px] font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px]">No of Ticket Completed</th>
                <th className="text-right px-[8px] py-[10px] font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-[40px] font-['Inter',sans-serif] font-normal text-[14px] text-[#717182]">No valets found</td>
                </tr>
              ) : (
                filtered.map((valet, i) => (
                  <tr key={valet.id} className={`border-b border-[rgba(0,0,0,0.1)] hover:bg-[#fafafa] transition-colors ${i === filtered.length - 1 ? "border-b-0" : ""}`}>
                    <td className="px-[8px] py-[0px] h-[53px] align-middle">
                      <div className="bg-[#ececf0] flex items-center justify-center overflow-clip rounded-full size-[32px]">
                        <span className="font-['Inter',sans-serif] font-medium text-[12px] leading-[16px] text-[#0a0a0a]">{valet.initials}</span>
                      </div>
                    </td>
                    <td className="px-[8px] py-[0px] h-[53px] align-middle">
                      <span className="font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px]">{valet.name}</span>
                    </td>
                    <td className="px-[8px] py-[0px] h-[53px] align-middle">
                      <ValetStatusBadge status={valet.status} />
                    </td>
                    <td className="px-[8px] py-[0px] h-[53px] align-middle">
                      <span className="font-['Inter',sans-serif] font-normal text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px]">{valet.completedTickets}</span>
                    </td>
                    <td className="px-[8px] py-[0px] h-[53px] align-middle text-right">
                      <EyeActionButton onClick={() => {}} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Settings Page ────────────────────────────────────────────────────────────

function SettingsPage() {
  return (
    <div className="bg-[#fafafa] min-h-full p-[24px] flex flex-col gap-[20px]">
      <div className="bg-white rounded-[12px] border border-[rgba(0,0,0,0.1)] p-[24px] flex flex-col gap-[24px]">
        <div>
          <h2 className="font-['Inter',sans-serif] font-semibold text-[16px] leading-[24px] text-[#0a0a0a] tracking-[-0.15px]">Settings</h2>
          <p className="font-['Inter',sans-serif] font-normal text-[14px] leading-[20px] text-[#717182] mt-[4px]">Manage your valet operations settings</p>
        </div>

        <div className="border-t border-[rgba(0,0,0,0.08)]" />

        {/* Location Settings */}
        <div className="flex flex-col gap-[16px]">
          <h3 className="font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px]">Location</h3>
          <SettingRow label="Location Name" value="Hotel Downtown" />
          <SettingRow label="Location Status" value={
            <div className="inline-flex h-[22px] items-center gap-[6px] overflow-clip px-[9px] py-[3px] rounded-[8px] border border-[rgba(0,0,0,0.1)]">
              <div className="bg-[#00c950] rounded-full size-[6px]" />
              <span className="font-['Inter',sans-serif] font-normal text-[12px] leading-[16px] text-[#0a0a0a]">Active</span>
            </div>
          } />
          <SettingRow label="Time Zone" value="Pacific Time (PT)" />
        </div>

        <div className="border-t border-[rgba(0,0,0,0.08)]" />

        {/* Operations Settings */}
        <div className="flex flex-col gap-[16px]">
          <h3 className="font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px]">Operations</h3>
          <SettingRow label="Retrieval SLA" value="6 minutes" />
          <SettingRow label="Key Rack Capacity" value="32 slots" />
          <SettingRow label="Parking Zones" value="A, B, C, R1, R2" />
          <SettingRow label="Default Parking Rate" value="$35.00 / session" />
        </div>

        <div className="border-t border-[rgba(0,0,0,0.08)]" />

        {/* Notifications */}
        <div className="flex flex-col gap-[16px]">
          <h3 className="font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a] tracking-[-0.15px]">Notifications</h3>
          <SettingRow label="Retrieval Alerts" value="Enabled" />
          <SettingRow label="SLA Breach Alerts" value="Enabled" />
          <SettingRow label="Incident Reports" value="Email + Dashboard" />
        </div>
      </div>
    </div>
  );
}

function SettingRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-[8px] border-b border-[rgba(0,0,0,0.05)] last:border-b-0">
      <span className="font-['Inter',sans-serif] font-normal text-[14px] leading-[20px] text-[#717182]">{label}</span>
      <span className="font-['Inter',sans-serif] font-medium text-[14px] leading-[20px] text-[#0a0a0a]">{value}</span>
    </div>
  );
}

// ─── App Root ──────────────────────────────────────────────────────────────────

export default function App() {
  const [activeTab, setActiveTab] = useState("Home");

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col font-['Inter',sans-serif]">
      <NavHeader activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1">
        {activeTab === "Home" && <HomePage />}
        {activeTab === "Valets" && <ValetsPage />}
        {activeTab === "Settings" && <SettingsPage />}
      </main>
    </div>
  );
}
