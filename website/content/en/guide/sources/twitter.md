# Twitter / X Bookmarks

Use the account whose bookmarks you intend to collect. Confirm it at authorization time, especially
when the application credentials belong to a different account. Start with a known bookmark. Review
the extension's
[archive scope and trust boundary](https://github.com/InKCre/docs/blob/main/20-product-tdd/twitter-archive-contract.md)
before connecting an archive client.

[Collector owner](https://github.com/InKCre/impl-py/tree/main/extensions/twitter)

For a connection used exclusively for bookmarks, set the Twitter extension's
`x_monkey_bookmark_user_id` to the account's numeric X ID as a string. Leave it unset for ordinary
archives. The script does not report which page sent a post. When this option is on, posts submitted
from other pages count too. Attached quotes and repost originals are excluded unless explicitly
listed.

When importing a JSON export, check the prefilled account or enter the owner's X ID. The default
import preserves history and file order. Only confirm a complete snapshot if the file includes every
bookmark and you know when it was exported. Missing posts in that snapshot will be marked absent.
You can also import posts alone.
