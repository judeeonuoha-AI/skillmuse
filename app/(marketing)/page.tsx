import { getCategories } from "@/services/categories.service";
import { getFeaturedTeachers } from "@/services/teachers.service";
import { getTestimonials } from "@/services/reviews.service";
import { getSubscriptionPriceKobo } from "@/services/platform-settings.service";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { PopularCategories } from "@/components/landing/popular-categories";
import { FeaturedTeachers } from "@/components/landing/featured-teachers";
import { WhySkillMuse } from "@/components/landing/why-skillmuse";
import { Pricing } from "@/components/landing/pricing";
import { Testimonials } from "@/components/landing/testimonials";
import { Faq } from "@/components/landing/faq";

export default async function Home() {
  const [categories, featuredTeachers, testimonials, studentPriceKobo, teacherPriceKobo] = await Promise.all([
    getCategories(),
    getFeaturedTeachers(6),
    getTestimonials(6),
    getSubscriptionPriceKobo("student"),
    getSubscriptionPriceKobo("teacher"),
  ]);

  return (
    <>
      <Hero />
      <HowItWorks />
      <PopularCategories categories={categories} />
      <FeaturedTeachers teachers={featuredTeachers} />
      <WhySkillMuse />
      <Pricing studentPriceKobo={studentPriceKobo} teacherPriceKobo={teacherPriceKobo} />
      <Testimonials reviews={testimonials} />
      <Faq />
    </>
  );
}
