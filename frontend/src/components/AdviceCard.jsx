import { Illustration } from "../assets/Illustrations.jsx";

export default function AdviceCard({ item }) {
  return (
    <article className="advice">
      <div className="advice-img"><Illustration name={item.image} /></div>
      <div className="advice-body">
        <h3>{item.title}</h3>
        <p>{item.body}</p>
        <ul>
          {item.steps.map((s) => <li key={s}>{s}</li>)}
        </ul>
      </div>
    </article>
  );
}
