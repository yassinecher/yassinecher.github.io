// The object that stands for each project, branch and chapter: { src, width, height, tile }. They
// are files, not code: a page only downloads the ones it shows.
import arches from "../architecture-renderer/objects/arches.js?emblem";
import binders from "../architecture-renderer/objects/binders.js?emblem";
import blueprint from "../architecture-renderer/objects/blueprint.js?emblem";
import lightbulb from "../architecture-renderer/objects/lightbulb.js?emblem";
import magnifier from "../architecture-renderer/objects/magnifier.js?emblem";
import mailbox from "../architecture-renderer/objects/mailbox.js?emblem";
import openbook from "../architecture-renderer/objects/openbook.js?emblem";
import person from "../architecture-renderer/objects/person.js?emblem";
import phone from "../architecture-renderer/objects/phone.js?emblem";
import robot from "../architecture-renderer/objects/robot.js?emblem";
import shopfront from "../architecture-renderer/objects/shopfront.js?emblem";
import toolbox from "../architecture-renderer/objects/toolbox.js?emblem";
import truck from "../architecture-renderer/objects/truck.js?emblem";

export const objects = { arches, binders, blueprint, lightbulb, magnifier, mailbox, openbook, person, phone, robot, shopfront, toolbox, truck };

const files = import.meta.glob("./*/look.json", { eager: true, query: "?emblem", import: "default" });
export const emblems = Object.fromEntries(Object.entries(files).map(([path, emblem]) => [path.split("/")[1], emblem]));
