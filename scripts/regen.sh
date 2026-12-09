#!/bin/bash
# Re-run the converter for every page (or the slugs given) and rebuild routes.
cd "$(dirname "$0")"
export MSYS_NO_PATHCONV=1
ALL="home:/ cognitive-ai:/index.php/cognitive-ai-model-orchestration/ contact-center:/index.php/contact-center-intel-tele/ enterprise-automation:/index.php/enterprise-automation-ipaas/ full-stack:/index.php/full-stack-product-engineering/ enterprise-web-app:/index.php/enterprise-web-app-development/ devops-cloud:/index.php/devops-cloud-infrastructure/ okr-strategy:/index.php/okr-strategy-execution-coaching/ platform-reliability:/index.php/24-7-platform-reliability-qa/ financial-services:/index.php/financial-services-2/ about-us:/index.php/about-us/ careers:/index.php/careers/ contact-us:/index.php/contact-us/"
for s in $ALL; do slug=${s%%:*}; p=${s#*:}
  if [ $# -gt 0 ] && [[ ! " $* " =~ " $slug " ]]; then continue; fi
  node convert.mjs $slug $p 2>&1 | grep -E "asset failed|WARNING|wrote"
done
node build-pages.mjs > /dev/null
# extra components (not covered by wpb_raw_html blocks)
if [ $# -eq 0 ] || [[ " $* " =~ " extras " ]]; then
  node convert.mjs careers /index.php/careers/ '--target=.page-padding.post-2539 > .row.wpb_row:nth-child(3) .wpb_wrapper' --name=jobs | grep -E "asset failed|WARN"
  node convert.mjs contact-us /index.php/contact-us/ '--target=.post-216 .wpb_row' --name=contact-row | grep -E "asset failed|WARN"
  node convert.mjs job-java-dev /index.php/2026/07/27/java-dev/ '--target=article.post-detail' --name=job | grep -E "asset failed|WARN"
  node convert.mjs job-senior-1 /index.php/2026/07/27/senior-full-stack-developer/ '--target=article.post-detail' --name=job | grep -E "asset failed|WARN"
  node convert.mjs job-senior-2 /index.php/2026/07/28/senior-full-stack-developer-2/ '--target=article.post-detail' --name=job | grep -E "asset failed|WARN"
fi
