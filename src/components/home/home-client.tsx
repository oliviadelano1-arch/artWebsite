"use client"

import { useEffect, useState } from "react"
import Image from "next/image"

import { cn } from "@/lib/utils"
import { Hero08, type Hero08Props } from "./hero-08-utils/hero-08"
import heroPic from "/public/hero-image.jpg" // Replace with your image path
import { FeaturedWork } from "./featured-work"
import { Hero } from "./hero"
import { MoreWorks } from "./more-works"
import AboutSection from "./about-section"
import { Ingrid_Darling } from 'next/font/google';

const ingridDarling = Ingrid_Darling({
  subsets: ['latin'],
  weight: '400',
});


export default function HomeClient({ hero, featured, works }: any) {
    //   const [heroImages, setHeroImages] = useState(hero)
    //   const [featuredImages, setFeaturedImages] = useState(featured)
    //   const [worksImages, setWorksImages] = useState(works)
    const brandName = "Olivia Delano"


    const values = {
        title: 'Discovering the craft behind sustainable, eco-friendly handmade art',
        description:
            'Enjoy the journey of discovery art in everyday life.',
        // socialProof: 'Join 40,000+ Makers Learning With Us',
        avatars: [
            // {
            //     src: 'https://cdn.21st.dev/assets/mirror/35/35e88d6df4352adfe86dbd6d4e74293990ddd3badd8b317aa098176c64df65bd.jpg',
            //     fallback: 'JD',
            // },
            // {
            //     src: 'https://cdn.21st.dev/assets/mirror/6d/6d76c261198390e80a6448b6dd6bf68179bda789fe2ec98ae29a8127b011334d.jpg',
            //     fallback: 'SL',
            // },
            // {
            //     src: 'https://cdn.21st.dev/assets/mirror/3b/3b8932f3a4d8063b129c8e624a531db16ea71cdcde0555425419aef2da5615d7.jpg',
            //     fallback: 'MV',
            // },
        ],
        cards: [
            {
                title: 'Explore the Gallery',
                subtitle: 'Browse curated work',
                image:
                    '/img1.jpg',
                imageAlt: 'Designers collaborating at a shared desk',
                invert: true,
                cta: {
                    ctaEnabled: true,
                    text: 'View Gallery',
                    link: '/works',
                    size: 'default',
                },
            },
            {
                title: "Let's Connect",
                subtitle: 'Learn more about Olivia',
                image:
                        '/img2.jpg',
                imageAlt: 'Designer working on a laptop in a studio',
                invert: true,
                cta: {
                    ctaEnabled: true,
                    text: 'About Us',
                    link: '/docs',
                    size: 'default',
                },
            },
        ],
        animation: 'subtle',
    } satisfies Hero08Props


    return (
        <>
            {/* <section className="relative w-full bg-white dark:bg-background pt-8  overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"> */}
                    {/* Image block */}
                    {/* <div className="relative z-10 w-full h-[400px] sm:h-[500px] lg:h-[600px] overflow-hidden rounded-2xl">
                        <Image
                            src={heroPic}
                            alt="Hero section banner"
                            fill
                            priority
                            sizes="(max-width: 1280px) 100vw, 1280px"
                            className="object-cover object-center"
                        />
                    </div> */}

                    {/* Display text positioned below the image */}
                    {/* <div
                        className="
        relative z-0
        mt-2 sm:mt-2
        w-full max-w-full overflow-hidden
        bg-gradient-to-b from-foreground/20 via-foreground/10 to-transparent
        dark:from-foreground/30 dark:via-foreground/15 dark:to-transparent
        bg-clip-text text-transparent/30 dark:text-slate-50/30
        leading-[1.05] sm:leading-none
        font-serif font-medium tracking-wide pointer-events-none select-none
        text-center px-4 mx-auto
        whitespace-normal sm:whitespace-nowrap
        text-[clamp(3.75rem,18vw,6rem)] sm:[font-size:clamp(4rem,9vw,12rem)]
      "
                    >
                        {brandName}
                    </div>
                </div>
            </section> */}


<section className="relative w-full overflow-hidden bg-white pt-8 dark:bg-background">
  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    {/* Image block */}
    <div className="relative z-10 h-[400px] w-full overflow-hidden rounded-2xl sm:h-[500px] lg:h-[600px]">
      <Image
        src={heroPic}
        alt="Hero section banner"
        fill
        priority
        sizes="(max-width: 1280px) 100vw, 1280px"
        className="object-cover object-center"
      />
    </div>

    {/* Display text positioned below the image */}
    <div
      className={`
        ${ingridDarling.className}
        relative z-0
        mt-2 sm:mt-2
        mx-auto w-full max-w-full overflow-hidden
        bg-gradient-to-b from-foreground/20 via-foreground/10 to-transparent
        dark:from-foreground/30 dark:via-foreground/15 dark:to-transparent
        bg-clip-text text-transparent/30 dark:text-slate-50/30
        leading-[1.1] sm:leading-none
        tracking-normal pointer-events-none select-none
        text-center px-4
        whitespace-normal sm:whitespace-nowrap
        text-[clamp(4.5rem,20vw,7.5rem)] sm:[font-size:clamp(5rem,11vw,14rem)]
      `}
    >
      {brandName}
    </div>
  </div>
</section>

            {/* About Section Directly Below */}
            <AboutSection artistName={brandName} />

            <Hero08 {...values} />
        </>


        // <div className="container relative">
        //     <section
        //         className={cn(
        //             "mx-auto flex max-w-[980px] flex-col items-center gap-2 py-8 md:py-12 md:pb-8 lg:pb-20"
        //         )}
        //     >
        //         <Hero images={heroImages} />
        //     </section>

        //     <section className="flex items-start justify-center gap-6 rounded-lg p-8">
        //         <FeaturedWork images={featuredImages} />
        //     </section>

        //     <section className="flex items-start justify-center gap-6 rounded-lg p-8">
        //         <MoreWorks images={worksImages} />
        //     </section>
        // </div>
    )
}
