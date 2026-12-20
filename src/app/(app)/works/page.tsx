import { getImagesAll } from "../../../../action/get-data-all";
import { WorksContent } from "@/components/home/works-content";

const PAYMENT_CONFIG = {
  venmoUsername: "Olivia-Delano-1",
  venmoLink: "https://venmo.com/u/Olivia-Delano-1",
  qrCodeUrl: "/IMG_2452.jpg",
};

export default async function BlocksPage() {
  const works = await getImagesAll();

  return (
    <div className="gap-3 md:flex md:flex-row-reverse md:items-start">
      <div className="grid flex-1 gap-24 lg:gap-48">
        <WorksContent works={works.data ?? []} payment={PAYMENT_CONFIG} />
      </div>
    </div>
  );
}

// import { getImagesAll } from "../../../../action/get-data-all"

// import { WorksContent } from "@/components/home/works-content"


// export default async function BlocksPage() {
// const works = await getImagesAll()

// // console.log(works)

//   return (
//     <div className="gap-3 md:flex md:flex-row-reverse md:items-start">
//       <div className="grid flex-1 gap-24 lg:gap-48">
//           <WorksContent works={works.data ?? []} />
//       </div>
//     </div>
//   )
// }

