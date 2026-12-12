import Image from "next/image";
import Survey from "../_components/Survey";

export default function SurveyPage() {
  return (
    <>
      <header className="head">
        <div className="headId">
          <span className="plate mc">
            <Image src="/survey/mc.png" width={600} height={350} alt="MBAYA CODE" sizes="64px" loading="eager" />
          </span>
          <div className="headTxt">
            <span className="brand">
              MBAYA <b>CODE</b>
            </span>
            <p className="title">Enquête numérique</p>
            <p className="desc">Le numérique au Gabon et MBAYA CODE CONTEST</p>
          </div>
        </div>
        <div className="partners">
          <span className="plate">
            <Image src="/survey/contest.png" width={600} height={469} alt="MBAYA CODE CONTEST 2026" sizes="56px" loading="eager" />
          </span>
          <span className="plate">
            <Image src="/survey/ustm.png" width={533} height={535} alt="Université des Sciences et Techniques de Masuku, 40 ans" sizes="56px" loading="eager" />
          </span>
        </div>
      </header>
      <Survey />
    </>
  );
}
