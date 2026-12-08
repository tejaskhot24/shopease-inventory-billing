# Reflection

## What was hardest
The hardest part of ShopEase was keeping stock accurate when a bill is saved. My first plan was to check the stock, save the bill, and then reduce the quantity. I realised this could leave wrong data if two bills happened at the same time or a step failed halfway. I fixed it with a MySQL transaction and `SELECT ... FOR UPDATE`, which locks the product rows while the bill is saved. If anything fails, everything is rolled back. When I tried to bill 99 soaps with only 1 in stock, the server rejected it. I also made the server calculate the total, so the browser cannot change prices.

## What I learned
Testing with bad input found bugs that normal use never showed. A product name with an apostrophe broke the delete confirmation until I moved it to a data attribute. I also became more comfortable with transactions, validation and parameterized queries.

## With more time
I would add login with roles first, because right now anyone can change stock. Then I would add automated tests for the billing transaction, pagination for large product lists, and GST on bills.
