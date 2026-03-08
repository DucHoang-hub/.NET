using Microsoft.AspNetCore.Mvc;

namespace FrestLandingPage.Controllers
{
    public class HomeController : Controller
    {
        public IActionResult Index()
        {
            // Features data
            ViewBag.Features = new List<dynamic>
            {
                new { Icon = "fas fa-code", Color = "#7367f0", Title = "Quality Code", Description = "Code structure that all developers will easily understand and fall in love with." },
                new { Icon = "fas fa-sync-alt", Color = "#00cfe8", Title = "Continuous Updates", Description = "Free updates for the next 12 months, including new demos and features." },
                new { Icon = "fas fa-rocket", Color = "#28c76f", Title = "Starter-Kit", Description = "Start your project quickly without having to remove unnecessary features." },
                new { Icon = "fas fa-plug", Color = "#ff9f43", Title = "API Ready", Description = "Just change the endpoint and see your own data loaded within seconds." },
                new { Icon = "fas fa-headset", Color = "#ea5455", Title = "Excellent Support", Description = "An easy-to-follow doc with lots of references and code examples." },
                new { Icon = "fas fa-book", Color = "#7367f0", Title = "Well Documented", Description = "An easy-to-follow doc with lots of references and code examples." }
            };

            // Testimonials data
            ViewBag.Testimonials = new List<dynamic>
            {
                new { Text = "Frest is hands down the most useful front end Bootstrap theme I've ever used. I can't wait to use it again for my next project.", Name = "Cecilia Payne", Role = "CEO of Airbnb", Initials = "CP", AvatarGradient = "linear-gradient(135deg, #7367f0, #9e95f5)" },
                new { Text = "I've never used a theme as versatile and flexible as Frest. It's my go to for building dashboard sites on almost any project.", Name = "Eugenia Moore", Role = "Founder of Hubspot", Initials = "EM", AvatarGradient = "linear-gradient(135deg, #28c76f, #48da89)" },
                new { Text = "This template is really clean & well documented. The docs are really easy to understand and it's always easy to find a screenshot.", Name = "Curtis Fletcher", Role = "Design Lead at Dribbble", Initials = "CF", AvatarGradient = "linear-gradient(135deg, #00cfe8, #1ce7ff)" },
                new { Text = "All the requirements for developers have been taken into consideration, so I'm able to build any interface I want.", Name = "Sara Smith", Role = "Founder of Continental", Initials = "SS", AvatarGradient = "linear-gradient(135deg, #ff9f43, #ffb976)" },
                new { Text = "I've never used a theme as versatile and flexible as Frest. It's my go to for building dashboard sites on almost any project.", Name = "Eugenia Moore", Role = "Founder of Hubspot", Initials = "EM", AvatarGradient = "linear-gradient(135deg, #ea5455, #f08182)" },
                new { Text = "Lorem ipsum dolor sit amet consectetur adipisicing elit. Veniam nemo mollitia, ad eum officia numquam nostrum consequuntur!", Name = "Sara Smith", Role = "Founder of Continental", Initials = "SS", AvatarGradient = "linear-gradient(135deg, #7367f0, #9e95f5)" }
            };

            // Team members data
            ViewBag.TeamMembers = new List<dynamic>
            {
                new { Name = "Sophie Gilbert", Role = "Project Manager", AvatarGradient = "linear-gradient(135deg, #7367f0, #9e95f5)" },
                new { Name = "Paul Miles", Role = "UI Designer", AvatarGradient = "linear-gradient(135deg, #00cfe8, #1ce7ff)" },
                new { Name = "Nannie Ford", Role = "Development Lead", AvatarGradient = "linear-gradient(135deg, #28c76f, #48da89)" },
                new { Name = "Chris Watkins", Role = "Marketing Manager", AvatarGradient = "linear-gradient(135deg, #ff9f43, #ffb976)" }
            };

            // Pricing plans data
            ViewBag.PricingPlans = new List<dynamic>
            {
                new {
                    Name = "Basic", Tagline = "A simple start for everyone", Icon = "fas fa-paper-plane",
                    MonthlyPrice = "0", AnnualPrice = "0", IsPopular = false,
                    Features = new List<string> { "Timeline", "Basic search", "Live chat widget", "Email marketing", "Custom Forms", "Traffic analytics", "Basic Support" }
                },
                new {
                    Name = "Team", Tagline = "For small to medium businesses", Icon = "fas fa-users",
                    MonthlyPrice = "49", AnnualPrice = "44", IsPopular = true,
                    Features = new List<string> { "Everything in basic", "Timeline with database", "Advanced search", "Marketing automation", "Advanced chatbot", "Campaign management", "Collaboration tools" }
                },
                new {
                    Name = "Enterprise", Tagline = "Solution for big organizations", Icon = "fas fa-building",
                    MonthlyPrice = "99", AnnualPrice = "89", IsPopular = false,
                    Features = new List<string> { "Everything in premium", "Timeline with database", "Fuzzy search", "A/B testing sandbox", "Custom permissions", "Social media automation", "Sales automation tools" }
                }
            };

            // Stats data
            ViewBag.Stats = new List<dynamic>
            {
                new { Icon = "fas fa-headset", Value = "7100", Suffix = "+", Label = "Support Tickets Resolved" },
                new { Icon = "fas fa-users", Value = "50000", Suffix = "+", Label = "Join creatives community" },
                new { Icon = "fas fa-star", Value = "4.8", Suffix = "/5", Label = "Highly Rated Products" },
                new { Icon = "fas fa-shield-alt", Value = "100", Suffix = "%", Label = "Money Back Guarantee" }
            };

            // FAQ data
            ViewBag.FAQs = new List<dynamic>
            {
                new { Question = "Do you charge for each upgrade?", Answer = "Absolutely not! We do not charge for any upgrades. Our technical team is working hard to constantly improve and release new features as our users need them. We release updates and patches regularly." },
                new { Question = "Do I need to purchase a license for each website?", Answer = "Yes, each website requires a separate license. However, you can use the same license across different environments (development, staging, production) for the same website." },
                new { Question = "What is regular license?", Answer = "A regular license allows you to use the product for a single end product which end users can use for free. You cannot charge the end users for using the product." },
                new { Question = "What is extended license?", Answer = "An extended license allows you to charge users for using the product. This is typically used for SaaS applications or products where end users pay for access." },
                new { Question = "Which license is applicable for SASS application?", Answer = "You will need an extended license for SaaS applications. This is because your users will be paying for access to the features built with our template." },
                new { Question = "How long do I get free updates?", Answer = "You get free updates for the lifetime of the product. We are constantly improving and adding new features, and all updates are included in your purchase." }
            };

            return View();
        }

        [HttpPost]
        public IActionResult Contact(string firstName, string lastName, string email, string message)
        {
            // Handle contact form submission
            TempData["ContactSuccess"] = "Your message has been sent successfully!";
            return RedirectToAction("Index");
        }

        public IActionResult Pricing()
        {
            ViewBag.PricingPlans = new List<dynamic>
            {
                new {
                    Name = "Starter", Price = "99", AnnualPrice = "84",
                    Description = "All the basics for business that are just getting started.",
                    ButtonStyle = "outline",
                    Features = new List<dynamic> {
                        new { Text = "Up to 10 users", Included = true },
                        new { Text = "150+ components", Included = true },
                        new { Text = "Basic support on Github", Included = true },
                        new { Text = "Monthly updates", Included = true },
                        new { Text = "Integrations", Included = false },
                        new { Text = "Full Support", Included = false }
                    }
                },
                new {
                    Name = "Pro", Price = "199", AnnualPrice = "169",
                    Description = "Better for growing business that want more customers.",
                    ButtonStyle = "primary", Badge = "15% OFF",
                    Features = new List<dynamic> {
                        new { Text = "Up to 10 users", Included = true },
                        new { Text = "150+ components", Included = true },
                        new { Text = "Basic support on Github", Included = true },
                        new { Text = "Monthly updates", Included = true },
                        new { Text = "Integrations", Included = true },
                        new { Text = "Full Support", Included = false }
                    }
                },
                new {
                    Name = "Enterprise", Price = "499", AnnualPrice = "424",
                    Description = "Advance features for enterprise who need more customization.",
                    ButtonStyle = "outline",
                    Features = new List<dynamic> {
                        new { Text = "Up to 10 users", Included = true },
                        new { Text = "150+ components", Included = true },
                        new { Text = "Basic support on Github", Included = true },
                        new { Text = "Monthly updates", Included = true },
                        new { Text = "Integrations", Included = true },
                        new { Text = "Full Support", Included = true }
                    }
                }
            };

            ViewBag.ComparisonFeatures = new List<dynamic>
            {
                new { Category = "Features", Items = new List<dynamic> {
                    new { Name = "14-Day Free Trial", Starter = true, Pro = true, Enterprise = true },
                    new { Name = "Components", Starter = "150+", Pro = "500+", Enterprise = "Unlimited" },
                    new { Name = "Community Support", Starter = true, Pro = true, Enterprise = true },
                    new { Name = "Integrations", Starter = false, Pro = true, Enterprise = true },
                    new { Name = "Custom Fields", Starter = false, Pro = "25", Enterprise = "Unlimited" },
                    new { Name = "Social Media Automation", Starter = false, Pro = true, Enterprise = true },
                    new { Name = "Priority Support", Starter = false, Pro = false, Enterprise = true },
                    new { Name = "Campaign Management", Starter = false, Pro = false, Enterprise = true },
                    new { Name = "Custom Permissions", Starter = false, Pro = false, Enterprise = true }
                }}
            };

            ViewBag.FAQs = new List<dynamic>
            {
                new { Question = "What counts towards the 100 responses limit?", Answer = "We count all responses submitted through all your forms in a month. If you already received 100 responses this month, you won't be able to receive any more responses until next month when the counter resets." },
                new { Question = "How do you process payments?", Answer = "We accept Visa®, MasterCard®, American Express®, and PayPal®. So you can be confident that your credit card information will be kept safe and secure." },
                new { Question = "What payment methods do you accept?", Answer = "2Checkout accepts all types of credit and debit cards (Visa®, MasterCard®, American Express®, JCB®, Discover®, Diners Club®) as well as PayPal payments." },
                new { Question = "Do you have a money-back guarantee?", Answer = "Yes! You may request a refund within 48 hours of your purchase. If you have any issues, just contact our support team and we'll be happy to assist you." },
                new { Question = "I have more questions. Where can I get help?", Answer = "Please contact us if you have any other questions or concerns. We are always happy to help!" }
            };

            return View();
        }
    }
}
