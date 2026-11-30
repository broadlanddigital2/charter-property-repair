import fs from "node:fs";
import path from "node:path";
import type { GetStaticProps } from "next";
import LegalPage from "../components/LegalPage";

type Props = { html: string };

// Text copied word for word from the old charterpropertyrepairs.co.uk page.
export const getStaticProps: GetStaticProps<Props> = async () => ({
  props: { html: fs.readFileSync(path.join(process.cwd(), "content", "terms-of-website-use.html"), "utf8").replace(/^<h2>[^<]*<\/h2>/, "") },
});

export default function TermsOfWebsiteUse({ html }: Props) {
  return <LegalPage title="Terms of website use" description="The terms for using the Charter Property Repairs website." html={html} />;
}
