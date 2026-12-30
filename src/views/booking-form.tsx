import type { Agent } from "../db/agents.js";
import type { Therapist } from "../db/appointments.js";
import type { Therapy } from "../db/therapies.js";
import { formatDay, formatTime } from "../format.js";
import { SelectField } from "./fields.js";
import { Layout } from "./layout.js";
import { ErrorMessage } from "./message.js";

export type Choices = {
  therapy?: Therapy;
  therapist?: Therapist;
  day?: string;
};

/** What is wrong with each choice. */
export type ChoiceErrors = { [Name in keyof Choices]?: string };

type TherapyOptionsProps = {
  label: string;
  therapies: Therapy[];
  chosen?: Therapy;
};

function TherapyOptions({ label, therapies, chosen }: TherapyOptionsProps) {
  if (therapies.length === 0) return null;
  return (
    <optgroup label={label}>
      {therapies.map(({ id, name }) => (
        <option value={id} selected={id === chosen?.id}>
          {name}
        </option>
      ))}
    </optgroup>
  );
}

type ChoicesPageProps = {
  agent: Agent;
  currentPath: string;
  recommended: Therapy[];
  others: Therapy[];
  therapists: Therapist[];
  days: string[];
  chosen: Choices;
  errors?: ChoiceErrors;
};

/** Step 1: what, with whom and on which day. */
export function ChoicesPage(props: ChoicesPageProps) {
  const { agent, currentPath, recommended, others, therapists, days } = props;
  const { chosen, errors } = props;
  const title = `Book an appointment for ${agent.name}`;
  return (
    <Layout title={title} isError={!!errors} currentPath={currentPath}>
      <h1>{title}</h1>
      {errors && <ErrorMessage>Check the marked choices.</ErrorMessage>}
      <form method="get" action={`/agents/${agent.id}/book`} class="narrow">
        <SelectField
          name="therapy"
          label="Therapy"
          prompt="Choose a therapy"
          error={errors?.therapy}
        >
          <TherapyOptions
            label={`Recommended for ${agent.name}`}
            therapies={recommended}
            chosen={chosen.therapy}
          />
          <TherapyOptions
            label="Other therapies"
            therapies={others}
            chosen={chosen.therapy}
          />
        </SelectField>
        <SelectField
          name="therapist"
          label="Therapist"
          prompt="Choose a therapist"
          error={errors?.therapist}
        >
          {therapists.map(({ id, name }) => (
            <option value={id} selected={id === chosen.therapist?.id}>
              {name}
            </option>
          ))}
        </SelectField>
        <SelectField
          name="day"
          label="Day"
          prompt="Choose a day"
          error={errors?.day}
        >
          {days.map((day) => (
            <option value={day} selected={day === chosen.day}>
              {formatDay(day)}
            </option>
          ))}
        </SelectField>
        <button type="submit">Show free times</button>
      </form>
    </Layout>
  );
}

type TimesPageProps = {
  agent: Agent;
  currentPath: string;
  chosen: Required<Choices>;
  times: string[];
  error?: string;
};

/** Step 2: one of the free times. */
export function TimesPage(props: TimesPageProps) {
  const { agent, currentPath, chosen, times, error } = props;
  const { therapy, therapist, day } = chosen;
  const title = `Choose a time for ${agent.name}`;
  const fields = {
    therapy: String(therapy.id),
    therapist: String(therapist.id),
    day,
  };
  return (
    <Layout title={title} isError={!!error} currentPath={currentPath}>
      <h1>{title}</h1>
      {error && <ErrorMessage id="time-error">{error}</ErrorMessage>}
      <p>
        {therapy.name} with {therapist.name} on {formatDay(day)}. An appointment
        lasts one hour.
      </p>
      {times.length === 0 ? (
        <p>
          {therapist.name} has no free times that suit {agent.name} on this day.
        </p>
      ) : (
        <form method="post" action={`/agents/${agent.id}/book`} class="narrow">
          {Object.entries(fields).map(([name, value]) => (
            <input type="hidden" name={name} value={value} />
          ))}
          <fieldset aria-describedby={error && "time-error"}>
            <legend>Free times (UTC)</legend>
            <div class="choices times">
              {times.map((time) => (
                <label>
                  <input type="radio" name="time" value={time} required />
                  {formatTime(time)}
                </label>
              ))}
            </div>
          </fieldset>
          <button type="submit">Book appointment</button>
        </form>
      )}
      <p>
        <a href={`/agents/${agent.id}/book?${new URLSearchParams({ ...fields, change: "yes" })}`}>
          Change the therapy, therapist or day
        </a>
      </p>
    </Layout>
  );
}
